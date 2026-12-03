"use strict";

// Compact views of the same recorded project assets used on the detail pages.
// Preview media do not handle pointer input; their enclosing links stay clickable.
(() => {
  const links = [...document.querySelectorAll("a[data-project-preview]")];
  if (!links.length) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const states = links.map(link => ({
    link, id: link.dataset.projectPreview, fallback: [...link.children],
    visible: false, ready: false, loading: false, time: 0
  }));
  const imageCache = new Map();
  const words = (en, zh) => document.documentElement.lang === "zh-CN" ? zh : en;
  let paused = reducedMotion.matches;
  let frame = 0, previousFrame = 0;

  const controls = document.createElement("div");
  controls.className = "preview-controls";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "preview-motion-toggle";
  controls.append(toggle);
  document.querySelector(".page-intro")?.append(controls);

  function syncControl() {
    toggle.textContent = paused ? words("Play previews", "播放预览") : words("Pause previews", "暂停预览");
    toggle.setAttribute("aria-pressed", String(paused));
  }

  function loadImage(source) {
    if (!imageCache.has(source)) imageCache.set(source, new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = source;
    }));
    return imageCache.get(source);
  }

  async function loadJSON(source) {
    const response = await fetch(source);
    if (!response.ok) throw new Error("Preview asset unavailable");
    return response.json();
  }

  function canPlay(state) {
    return state.visible && !paused && !document.hidden;
  }

  function fit(image, width, height, padding = 8) {
    const scale = Math.min((width - padding * 2) / image.naturalWidth, (height - padding * 2) / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    return { x: (width - w) / 2, y: (height - h) / 2, w, h };
  }

  function drawImage(ctx, image, rect, opacity = 1) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  }

  function drawComparison(state, before, after) {
    const { ctx, width, height, time } = state;
    const rect = fit(after, width, height, state.id === "panoramas" ? Math.min(width, height) * .05 : 6);
    const split = .5 + .5 * Math.sin(time / 2);
    drawImage(ctx, after, rect);
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w * split, rect.h); ctx.clip();
    drawImage(ctx, before, rect); ctx.restore();
    const x = rect.x + rect.w * split;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, rect.y); ctx.lineTo(x, rect.y + rect.h); ctx.stroke();
    ctx.strokeStyle = "#173d5980"; ctx.lineWidth = .6; ctx.stroke();
  }

  function drawCups(state) {
    const phase = state.time / 3.2;
    const index = Math.floor(phase) % state.images.length;
    const next = (index + 1) % state.images.length;
    const fade = Math.max(0, Math.min(1, (phase % 1 - .82) / .18));
    const frames = state.cupFrames || state.images;
    const rect = state.cupFrames ? { x: 0, y: 0, w: state.width, h: state.height } : fit(state.images[index], state.width, state.height);
    drawImage(state.ctx, frames[index], rect);
    if (fade && state.cupFrames) drawImage(state.ctx, frames[next], rect, fade);
  }

  function buildCupFrames(state) {
    const size = `${state.canvas.width}x${state.canvas.height}`;
    if (state.cupFrameSize === size) return;
    const frames = state.images.map(image => {
      const buffer = document.createElement("canvas");
      buffer.width = state.canvas.width; buffer.height = state.canvas.height;
      const ctx = buffer.getContext("2d");
      if (!ctx) return null;
      ctx.setTransform(buffer.width / state.width, 0, 0, buffer.height / state.height, 0, 0);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, state.width, state.height);
      drawImage(ctx, image, fit(image, state.width, state.height));
      return buffer;
    });
    // Each buffer is fully opaque, including the margins around contained images.
    // Fading the complete buffer removes the previous image's letterbox remnants.
    state.cupFrames = frames.every(Boolean) ? frames : null;
    state.cupFrameSize = size;
  }

  function drawFilters(state) {
    const { ctx, width, height } = state;
    const [apple, orange, blend] = state.images;
    const rect = fit(blend, width, height);
    const split = .5 + .5 * Math.sin(state.time / 2);
    // The left side shows a direct join of the two real inputs; the right is
    // the recorded blended result. No new model result is generated here.
    drawImage(ctx, blend, rect);
    ctx.save(); ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w * split, rect.h); ctx.clip();
    drawImage(ctx, apple, rect);
    ctx.save(); ctx.beginPath(); ctx.rect(rect.x + rect.w / 2, rect.y, rect.w / 2, rect.h); ctx.clip();
    drawImage(ctx, orange, rect); ctx.restore(); ctx.restore();
    ctx.strokeStyle = "#086e70"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(rect.x + rect.w * split, rect.y); ctx.lineTo(rect.x + rect.w * split, rect.y + rect.h); ctx.stroke();
  }

  function drawStatue(state) {
    const { ctx, width, height } = state;
    const yaw = .4 * Math.sin(state.time / 6), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const size = Math.min(width, height);
    state.points.map(point => {
      const x = cy * point[0] - sy * point[2], z = sy * point[0] + cy * point[2];
      return { x, y: cp * point[1] - sp * z, depth: sp * point[1] + cp * z, colour: point[3] };
    }).sort((a, b) => b.depth - a.depth).forEach(point => {
      const perspective = state.cameraDistance / (state.cameraDistance + point.depth);
      const scale = .43 * size * perspective;
      ctx.fillStyle = point.colour; ctx.beginPath();
      ctx.arc(width / 2 + point.x * scale, height / 2 + point.y * scale, Math.max(.55, size * .003 * perspective), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function draw(state) {
    if (!state.ready || !state.ctx) return;
    const { ctx, canvas, width, height } = state;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = state.id === "reconstruction" ? "#f4f8fa" : "#ffffff"; ctx.fillRect(0, 0, width, height);
    if (state.id === "timmies") drawCups(state);
    else if (state.id === "reconstruction") drawStatue(state);
    else if (state.id === "filters") drawFilters(state);
    else drawComparison(state, state.images[0], state.images[1]);
  }

  function resize(state) {
    if (!state.canvas) return;
    state.width = Math.max(1, state.link.clientWidth || 200);
    state.height = Math.max(1, state.link.clientHeight || 200);
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    state.canvas.width = Math.round(state.width * ratio);
    state.canvas.height = Math.round(state.height * ratio);
    if (state.id === "timmies") buildCupFrames(state);
    draw(state);
  }

  function reveal(state) {
    state.fallback.forEach(element => { element.hidden = true; });
    state.ready = true;
    state.link.dataset.previewReady = "true";
  }

  function syncVideo(state) {
    if (!state.video) return;
    if (canPlay(state)) {
      const playing = state.video.play();
      if (playing?.catch) playing.catch(() => { /* The original icon remains available if autoplay is blocked. */ });
    } else state.video.pause();
  }

  function createVideo(state) {
    const video = document.createElement("video");
    video.className = "catalog-preview";
    video.setAttribute("aria-hidden", "true");
    video.hidden = true;
    video.muted = true; video.loop = true; video.playsInline = true;
    video.preload = "metadata";
    state.video = video;
    video.addEventListener("loadeddata", () => {
      reveal(state); video.hidden = false;
      state.link.classList.add("video-preview-ready");
      syncVideo(state);
    }, { once: true });
    video.src = "assets/opengl-animation.mp4";
    state.link.append(video);
    syncVideo(state);
  }

  async function prepare(state) {
    if (state.id === "opengl") { createVideo(state); return; }
    if (state.id === "timmies") {
      const manifest = await loadJSON("assets/demos/cup-detection-slides.json");
      const all = (Array.isArray(manifest) ? manifest : manifest.images).map(item => typeof item === "string" ? { src: item } : item);
      const refined = all.filter(item => /^Refined detector\b/i.test(item.caption_en || ""));
      const slides = (refined.length ? refined : all).slice(0, 2);
      if (!slides.length) throw new Error("No recorded detections");
      state.images = await Promise.all(slides.map(slide => loadImage(slide.src)));
    } else if (state.id === "reconstruction") {
      const data = await loadJSON("assets/demos/reconstruction-points.json?v=20261204e");
      const points = data.points.filter(point => point.length >= 6 && point.slice(0, 3).every(Number.isFinite));
      if (!points.length) throw new Error("No recorded 3D points");
      const view = data.view || {}, centre = view.center || [0, 0, 0], signs = view.axisSigns || [-1, -1, 1], radius = view.fitRadius || 1;
      const stride = Math.max(1, Math.ceil(points.length / 2500));
      state.points = points.filter((_, index) => index % stride === 0).map(point => [
        (point[0] - centre[0]) * signs[0] / radius, (point[1] - centre[1]) * signs[1] / radius, (point[2] - centre[2]) * signs[2] / radius,
        `rgb(${point[3]},${point[4]},${point[5]})`
      ]);
      state.pitch = view.pitch ?? -Math.PI / 18;
      state.cameraDistance = view.cameraDistance || 4.6;
    } else {
      const sources = {
        panoramas: ["assets/demos/panorama-before.webp", "assets/demos/panorama-after.webp"],
        alignment: ["assets/demos/alignment-before.webp", "assets/demos/alignment-after.webp"],
        filters: ["assets/demos/filter-apple.png", "assets/demos/filter-orange.png", "assets/demos/filter-blend.png"]
      }[state.id];
      if (!sources) throw new Error("Unknown preview");
      state.images = await Promise.all(sources.map(loadImage));
    }
    const canvas = document.createElement("canvas");
    canvas.className = "catalog-preview"; canvas.setAttribute("aria-hidden", "true");
    state.canvas = canvas; state.ctx = canvas.getContext("2d");
    if (!state.ctx) throw new Error("Canvas unavailable");
    state.link.append(canvas);
    state.ready = true; resize(state); reveal(state);
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => resize(state)).observe(state.link);
    wake();
  }

  function ensureLoaded(state) {
    if (state.loading) return;
    state.loading = true;
    prepare(state).catch(() => { state.link.dataset.previewReady = "false"; });
  }

  function tick(now) {
    frame = 0;
    if (!previousFrame) previousFrame = now;
    const elapsed = (now - previousFrame) / 1000;
    if (elapsed >= 1 / 24) {
      previousFrame = now;
      states.forEach(state => {
        if (state.ready && state.ctx && canPlay(state)) { state.time += Math.min(elapsed, .15); draw(state); }
      });
    }
    if (states.some(state => state.ready && state.ctx && canPlay(state))) frame = requestAnimationFrame(tick);
    else previousFrame = 0;
  }

  function wake() {
    states.forEach(syncVideo);
    if (!frame && states.some(state => state.ready && state.ctx && canPlay(state))) frame = requestAnimationFrame(tick);
  }

  toggle.addEventListener("click", () => { paused = !paused; syncControl(); wake(); });
  reducedMotion.addEventListener("change", () => { paused = reducedMotion.matches; syncControl(); wake(); });
  document.addEventListener("visibilitychange", wake);
  new MutationObserver(syncControl).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const state = states.find(item => item.link === entry.target);
        if (!state) return;
        state.visible = entry.isIntersecting;
        if (state.visible) ensureLoaded(state);
      });
      wake();
    }, { threshold: .02 });
    states.forEach(state => observer.observe(state.link));
  } else { states.forEach(state => { state.visible = true; ensureLoaded(state); }); wake(); }
  syncControl();
})();
