"use strict";

const exportButton = document.getElementById("export-gif");
exportButton.onclick = async () => {
  if (busy) return;
  busy = true;
  const size = 640, fps = 15;
  const still = motion.mode === "off" || motion.mode === "material" && !Object.values(partsState[settings.object]).some(hasEffects);
  const count = still || !motion.playing ? 1 : 6 * fps;
  const { time, playing, speed: rate } = motion;
  const main = document.body;
  const screen = context;
  setPlaying(false);
  exportButton.disabled = true;
  main.inert = true;
  try {
    let gif, colors;
    const colourHouse = scenePalette && settings.object === "House_01";
    const gray = Uint8Array.from({ length: 768 }, (_, i) => Math.floor(i / 3));
    const target = document.createElement("canvas");
    target.width = target.height = size;
    const ctx = target.getContext("2d", {willReadFrequently:true});
    for (let i = 0; i < count; i++) {
      ctx.resetTransform();
      ctx.fillStyle = colourHouse ? backdrop : "#101010";
      ctx.fillRect(0, 0, size, size);
      ctx.translate(size / 2, size / 2);
      ctx.scale(size / 600, size / 600);
      // Restore screen state before yielding to the browser.
      try {
        context = ctx;
        motion.time = time + i * rate / fps;
        drawScene(600, 600);
      } finally {
        context = screen;
        motion.time = time;
      }
      const delay = Math.round((i+1)*100/fps) - Math.round(i*100/fps);
      const pixels = ctx.getImageData(0,0,size,size).data;
      if (!gif) {
        colors = colourHouse ? indexColors([pixels]) : {
          palette: gray,
          convert: p => Uint8Array.from({length: size * size}, (_, j) => p[4 * j]),
        };
        gif = worldGifWriter(size, size, colors.palette);
      }
      gif.frame(colors.convert(pixels), delay);
      exportButton.textContent = 'GIF ' + Math.round(100*(i+1)/count) + '%';
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    downloadFile(gif.finish(), [settings.object, motion.mode, settings.seed, Date.now()].join("-") + ".gif");
  } catch (error) {
    console.error(error);
    alert("GIF export failed. Please try again.");
  } finally {
    main.inert = false;
    busy = false;
    exportButton.disabled = false;
    exportButton.textContent = "Скачать GIF";
    setPlaying(playing);
  }
};
