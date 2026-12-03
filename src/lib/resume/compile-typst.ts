/**
 * Admin-only. The Typst compiler is about 28 MB of WebAssembly, over the 25 MiB per-file limit for Workers static
 * assets, so it is fetched from the jsDelivr CDN (pinned to the installed version) instead of being bundled.
 * The public site never imports this file; it only serves the PDF produced here.
 */
const COMPILER_WASM_URL =
    "https://cdn.jsdelivr.net/npm/@myriaddreamin/typst-ts-web-compiler@0.7.0/pkg/typst_ts_web_compiler_bg.wasm";

let compilerReady: Promise<(typeof import("@myriaddreamin/typst.ts"))["$typst"]> | undefined;

function loadCompiler() {
    compilerReady ??= import("@myriaddreamin/typst.ts").then(({ $typst }) => {
        $typst.setCompilerInitOptions({ getModule: () => COMPILER_WASM_URL });
        return $typst;
    });
    return compilerReady;
}

export async function compileTypstToPdf(source: string) {
    const typst = await loadCompiler();
    const pdf = await typst.pdf({ mainContent: source });
    if (!pdf) throw new Error("Typst produced no output.");
    return pdf;
}

/** Base64 without spreading a large array into `String.fromCharCode`, which overflows the call stack. */
export function bytesToBase64(bytes: Uint8Array) {
    let binary = "";
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
}
