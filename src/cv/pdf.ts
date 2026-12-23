// The PDF reader is big, so it sits in its own file and only comes along when someone drops a PDF.
import * as lib from "pdfjs-dist/legacy/build/pdf.min.mjs"
import * as handler from "pdfjs-dist/legacy/build/pdf.worker.min.mjs"
Object.assign(globalThis, { pdfjsWorker: handler, cvPdf: lib })
