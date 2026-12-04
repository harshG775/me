import { useEffect, useRef } from "react";

import { useBackgroundEffect } from "#/components/providers/background-effect";

/** Small deterministic generator, so the paper is the same on every draw and every resize. */
function seeded(seed: number) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Colours come from the theme tokens, so the canvas follows light and dark mode. */
function readPalette() {
    const style = getComputedStyle(document.documentElement);
    const token = (name: string) => style.getPropertyValue(name).trim();
    return {
        dark: document.documentElement.classList.contains("dark"),
        leafA: token("--leaf-a"),
        leafB: token("--leaf-b"),
    };
}

/** Edge of the repeating noise tile, in CSS pixels. Random noise has no pattern, so the repeat is invisible. */
const GRAIN_TILE = 256;
/** Strongest speck of grain, as a share of full opacity. Keep it low: this is texture, not decoration. */
const GRAIN_STRENGTH = 0.035;

/** One tile of random noise as a PNG blob: dark specks on light paper, light specks on dark paper. */
function grainTile(pixels: number, dark: boolean): Promise<Blob | null> {
    const tile = document.createElement("canvas");
    tile.width = pixels;
    tile.height = pixels;
    const ctx = tile.getContext("2d");
    if (!ctx) return Promise.resolve(null);

    const random = seeded(7);
    const image = ctx.createImageData(pixels, pixels);
    const shade = dark ? 255 : 0;
    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i] = shade;
        image.data[i + 1] = shade;
        image.data[i + 2] = shade;
        image.data[i + 3] = random() * GRAIN_STRENGTH * 255;
    }
    ctx.putImageData(image, 0, 0);
    return new Promise((resolve) => tile.toBlob(resolve, "image/png"));
}

/**
 * The film grain is the page's own CSS background (see `body` in base.css), not part of the canvas. The browser paints
 * it behind everything and always fills the whole screen, so mobile address bars hiding and showing can never leave
 * a gap. This only makes the tile (one device pixel per speck, so it stays crisp on dense screens) and hands it to
 * the stylesheet through two custom properties; it is rebuilt when the theme or the pixel ratio changes.
 */
function useGrain() {
    useEffect(() => {
        const root = document.documentElement;
        let current = "";
        let dpr = 0;
        let dark: boolean | null = null;
        let stopped = false;

        const apply = async () => {
            const nextDpr = window.devicePixelRatio || 1;
            const nextDark = root.classList.contains("dark");
            if (nextDpr === dpr && nextDark === dark) return;
            dpr = nextDpr;
            dark = nextDark;

            const pixels = Math.round(GRAIN_TILE * dpr);
            const blob = await grainTile(pixels, nextDark);
            if (!blob || stopped) return;
            const url = URL.createObjectURL(blob);
            root.style.setProperty("--grain-image", `url(${url})`);
            root.style.setProperty("--grain-size", `${pixels / dpr}px`);
            if (current) URL.revokeObjectURL(current);
            current = url;
        };
        void apply();

        // Zooming the page changes the pixel ratio and fires a resize.
        window.addEventListener("resize", apply);
        const themeWatcher = new MutationObserver(apply);
        themeWatcher.observe(root, { attributes: true, attributeFilter: ["class"] });

        return () => {
            stopped = true;
            window.removeEventListener("resize", apply);
            themeWatcher.disconnect();
            root.style.removeProperty("--grain-image");
            root.style.removeProperty("--grain-size");
            if (current) URL.revokeObjectURL(current);
        };
    }, []);
}

const LEAF_COUNT = 12;
/** Seconds for a ripple ring to spread out and fade. */
const RIPPLE_SECONDS = 6;
/** Frames are capped at about 30 a second: the motion is slow, and it halves the work. */
const FRAME_MS = 33;
/** Seconds over which the leaves fade in after the page loads. */
const FADE_IN_SECONDS = 3;
/** The canvas never renders sharper than 2x, however dense the screen. */
const MAX_DPR = 2;

const SHAPES = ["maple", "fan", "leaf"] as const;
type ShapeName = (typeof SHAPES)[number];

const leaves = (() => {
    const random = seeded(2024);
    return Array.from({ length: LEAF_COUNT }, (_, index) => ({
        shape: SHAPES[index % SHAPES.length] as ShapeName,
        tone: index % 2 === 0 ? ("leafA" as const) : ("leafB" as const),
        y: 0.06 + random() * 0.86,
        size: 18 + random() * 20,
        opacity: 0.3 + random() * 0.3,
        // A slow current: each leaf takes one to two minutes to cross the screen.
        drift: 70 + random() * 60,
        phase: random(),
        bob: 4 + random() * 8,
        bobSeconds: 4 + random() * 4,
        tilt: ((8 + random() * 14) * Math.PI) / 180,
    }));
})();

/** A five-lobed maple outline on a 24-unit grid: long tips alternating with shallow valleys, plus its veins. */
function mapleGeometry() {
    const centerX = 12;
    const centerY = 13;
    const tips = [
        [-90, 10.5],
        [-28, 8.6],
        [28, 6.4],
        [152, 6.4],
        [208, 8.6],
    ] as const;
    const point = (degrees: number, radius: number) => {
        const x = centerX + Math.cos((degrees * Math.PI) / 180) * radius;
        const y = centerY + Math.sin((degrees * Math.PI) / 180) * radius;
        return `${x.toFixed(2)} ${y.toFixed(2)}`;
    };

    let outline = "";
    let veins = "";
    tips.forEach(([angle, radius], index) => {
        const next = tips[(index + 1) % tips.length]![0];
        const valley = (angle + (next < angle ? next + 360 : next)) / 2;
        outline += `${index === 0 ? "M" : "L"}${point(angle, radius)}L${point(valley, 4.2)}`;
        veins += `M${centerX} ${centerY}L${point(angle, radius * 0.82)}`;
    });
    return { body: `${outline}Z`, veins };
}

/** The three leaf outlines, each with veins and a stem, built once in the browser (Path2D does not exist on the server). */
function buildShapes(): Record<ShapeName, { body: Path2D; veins: Path2D; stem: Path2D }> {
    const maple = mapleGeometry();
    return {
        maple: { body: new Path2D(maple.body), veins: new Path2D(maple.veins), stem: new Path2D("M12 13L12 23") },
        fan: {
            body: new Path2D("M12 22V14C5 14 2 8 3 4C6 6 9 5 12 3C15 5 18 6 21 4C22 8 19 14 12 14Z"),
            veins: new Path2D("M12 14L5.5 6M12 14L8.5 4.6M12 14V3.6M12 14L15.5 4.6M12 14L18.5 6"),
            stem: new Path2D("M12 14L12 22.5"),
        },
        leaf: {
            body: new Path2D("M12 2C18 6 20 13 12 22C4 13 6 6 12 2Z"),
            veins: new Path2D("M12 5V21M12 9.5L8 6.8M12 14L7.6 10.6M12 9.5L16 6.8M12 14L16.4 10.6"),
            stem: new Path2D("M12 21L12 23.5"),
        },
    };
}

/** A rectangle of the canvas, in device pixels. */
type Box = { x: number; y: number; width: number; height: number };

const pixelRatio = () => Math.min(MAX_DPR, window.devicePixelRatio || 1);

/**
 * The public site's backdrop. The film grain is plain CSS on the page (see useGrain). On top of it, a transparent
 * canvas, built the way innei.in builds theirs: fixed, deaf to the pointer, resized through a debounced
 * ResizeObserver, with a capped frame rate and pixel ratio and a fade-in. When the footer switch is on, and the
 * visitor hasn't asked for reduced motion, leaves float across it on slow water with a faint ripple under each.
 * Each frame only the small areas the leaves touched are cleared and redrawn.
 *
 * The canvas is sized to the large viewport (100lvh), the height with mobile toolbars hidden. That size never
 * changes while scrolling, so there is nothing to re-measure when the address bar slides away, and the canvas always
 * covers the whole screen.
 */
export function PaperBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { enabled } = useBackgroundEffect();
    useGrain();

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const shapes = buildShapes();
        const animate = enabled && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let palette = readPalette();
        let width = 0;
        let height = 0;
        let dpr = 1;
        let sizeKey = "";
        // Where the leaves were drawn last frame, to be cleared before drawing the next.
        let dirty: Box[] = [];

        const keyOf = () => `${canvas.clientWidth}x${canvas.clientHeight}@${pixelRatio()}`;

        const paint = () => {
            width = canvas.clientWidth;
            height = canvas.clientHeight;
            dpr = pixelRatio();
            sizeKey = keyOf();
            // Setting the size also clears the canvas.
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            dirty = [];
        };
        paint();

        let resizeTimer = 0;
        const resizeWatcher = new ResizeObserver(() => {
            window.clearTimeout(resizeTimer);
            // Only rebuild when the size or pixel ratio really changed.
            resizeTimer = window.setTimeout(() => keyOf() !== sizeKey && paint(), 150);
        });
        resizeWatcher.observe(canvas);
        const themeWatcher = new MutationObserver(() => {
            palette = readPalette();
        });
        themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        let frame = 0;
        let last = performance.now();
        // The animation clock only advances in small steps, so returning to a long-hidden tab doesn't make leaves jump.
        let clock = 0;
        const render = (now: number) => {
            frame = requestAnimationFrame(render);
            if (now - last < FRAME_MS) return;
            clock += Math.min(0.1, (now - last) / 1000);
            last = now;

            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
            for (const box of dirty) ctx.clearRect(box.x, box.y, box.width, box.height);
            dirty = [];

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const fadeIn = Math.min(1, clock / FADE_IN_SECONDS);
            const appear = fadeIn * fadeIn * (3 - 2 * fadeIn);
            const veinColor = palette.dark ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.2)";

            for (const leaf of leaves) {
                const progress = (clock / leaf.drift + leaf.phase) % 1;
                const swell = Math.sin((clock * Math.PI) / leaf.bobSeconds + leaf.phase * 6.28);
                const centerX = -0.12 * width + progress * 1.24 * width + leaf.size / 2;
                const centerY = leaf.y * height + swell * leaf.bob + leaf.size / 2;
                const color = palette[leaf.tone];

                // The ripple spreads from under the leaf and fades as it grows; flattened, as water seen at an angle.
                const ripple = (clock / RIPPLE_SECONDS + leaf.phase) % 1;
                const radius = (leaf.size / 2) * (0.8 + 2.2 * ripple);
                ctx.globalAlpha = leaf.opacity * 0.5 * (1 - ripple) * appear;
                ctx.strokeStyle = color;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.ellipse(centerX, centerY, radius, radius * 0.45, 0, 0, Math.PI * 2);
                ctx.stroke();

                const shape = shapes[leaf.shape];
                ctx.save();
                ctx.globalAlpha = leaf.opacity * appear;
                ctx.translate(centerX, centerY);
                ctx.rotate(swell * leaf.tilt);
                ctx.scale(leaf.size / 24, leaf.size / 24);
                ctx.translate(-12, -12);
                ctx.fillStyle = color;
                ctx.fill(shape.body);
                ctx.lineCap = "round";
                ctx.strokeStyle = veinColor;
                ctx.lineWidth = 0.5;
                ctx.stroke(shape.veins);
                ctx.strokeStyle = color;
                ctx.lineWidth = 1.1;
                ctx.stroke(shape.stem);
                ctx.restore();

                // The widest the ripple gets is 1.5 leaf sizes from the centre; two spare pixels cover the stroke.
                const reach = leaf.size * 1.5 + 2;
                const x = Math.max(0, Math.floor((centerX - reach) * dpr));
                const y = Math.max(0, Math.floor((centerY - reach) * dpr));
                const boxWidth = Math.min(canvas.width - x, Math.ceil(reach * 2 * dpr) + 2);
                const boxHeight = Math.min(canvas.height - y, Math.ceil(reach * 2 * dpr) + 2);
                if (boxWidth > 0 && boxHeight > 0) dirty.push({ x, y, width: boxWidth, height: boxHeight });
            }
        };
        if (animate) frame = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(resizeTimer);
            resizeWatcher.disconnect();
            themeWatcher.disconnect();
        };
    }, [enabled]);

    return (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-lvh w-full" />
    );
}
