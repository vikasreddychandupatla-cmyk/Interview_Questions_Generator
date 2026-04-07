import io
import logging

logger = logging.getLogger(__name__)

def extract_text_with_pdfplumber(pdf_bytes):
    try:
        import pdfplumber
        text_parts = []
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for i, page in enumerate(pdf.pages, 1):
                t = page.extract_text()
                if t:
                    text_parts.append(f"--- Page {i} ---\n{t}")
        result = "\n\n".join(text_parts)
        if result.strip():
            logger.info("pdfplumber succeeded")
            return result
    except Exception as e:
        logger.warning(f"pdfplumber failed: {e}")
    return ""

def extract_text_with_pymupdf(pdf_bytes):
    try:
        import fitz
        text_parts = []
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        for i in range(len(doc)):
            t = doc.load_page(i).get_text("text")
            if t.strip():
                text_parts.append(f"--- Page {i+1} ---\n{t}")
        doc.close()
        result = "\n\n".join(text_parts)
        if result.strip():
            logger.info("PyMuPDF succeeded")
            return result
    except Exception as e:
        logger.warning(f"PyMuPDF failed: {e}")
    return ""

def extract_text_with_pypdf2(pdf_bytes):
    try:
        import PyPDF2
        text_parts = []
        reader = PyPDF2.PdfReader(io.BytesIO(pdf_bytes))
        for i, page in enumerate(reader.pages, 1):
            t = page.extract_text()
            if t:
                text_parts.append(f"--- Page {i} ---\n{t}")
        result = "\n\n".join(text_parts)
        if result.strip():
            logger.info("PyPDF2 succeeded")
            return result
    except Exception as e:
        logger.warning(f"PyPDF2 failed: {e}")
    return ""

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    text = extract_text_with_pdfplumber(pdf_bytes)
    if text.strip():
        return text
    text = extract_text_with_pymupdf(pdf_bytes)
    if text.strip():
        return text
    text = extract_text_with_pypdf2(pdf_bytes)
    if text.strip():
        return text
    raise ValueError(
        "Could not extract text. PDF may be image-based. "
        "Please use a text-based PDF resume."
    )