use lopdf::Document;
use serde::Serialize;

const MAX_INPUT_FILE_BYTES: usize = 100 * 1024 * 1024;
const MAX_PDF_PAGES: usize = 500;

#[derive(Serialize)]
struct PdfInspection {
    page_count: usize,
    size_bytes: usize,
}

fn validate_pdf_size(data: &[u8]) -> Result<(), String> {
    if data.is_empty() {
        return Err("The selected PDF is empty.".into());
    }
    if data.len() > MAX_INPUT_FILE_BYTES {
        return Err("Each input file must be 100 MB or smaller.".into());
    }
    Ok(())
}

#[tauri::command]
fn optimize_pdf_native(data: Vec<u8>) -> Result<Vec<u8>, String> {
    validate_pdf_size(&data)?;
    let mut document = Document::load_mem(&data)
        .map_err(|error| format!("Could not read this PDF: {error}"))?;
    let page_count = document.get_pages().len();
    if page_count == 0 {
        return Err("This PDF does not contain any pages.".into());
    }
    if page_count > MAX_PDF_PAGES {
        return Err("PDF exceeds the 500-page processing limit.".into());
    }
    document.compress();
    let mut output = Vec::new();
    document.save_to(&mut output)
        .map_err(|error| format!("Could not write the optimized PDF: {error}"))?;
    if output.is_empty() {
        return Err("The optimized PDF output is empty.".into());
    }
    if output.len() >= data.len() {
        return Err("Structural optimization did not reduce this PDF. No larger output was created.".into());
    }
    Ok(output)
}

#[tauri::command]
fn inspect_pdf(data: Vec<u8>) -> Result<PdfInspection, String> {
    validate_pdf_size(&data)?;
    let document = Document::load_mem(&data)
        .map_err(|error| format!("Could not read this PDF: {error}"))?;
    let page_count = document.get_pages().len();
    if page_count == 0 {
        return Err("This PDF does not contain any pages.".into());
    }
    if page_count > MAX_PDF_PAGES {
        return Err("PDF exceeds the 500-page processing limit.".into());
    }
    Ok(PdfInspection {
        page_count,
        size_bytes: data.len(),
    })
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![inspect_pdf, optimize_pdf_native])
        .run(tauri::generate_context!())
        .expect("failed to run Universal PDF Studio");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rejects_empty_pdf_data() {
        assert!(inspect_pdf(Vec::new()).is_err());
    }

    #[test]
    fn rejects_non_pdf_data() {
        assert!(inspect_pdf(b"not a pdf".to_vec()).is_err());
    }

    #[test]
    fn rejects_oversized_native_input() {
        assert!(validate_pdf_size(&vec![0; MAX_INPUT_FILE_BYTES + 1]).is_err());
    }

    #[test]
    fn accepts_input_at_size_limit() {
        assert!(validate_pdf_size(&vec![0; MAX_INPUT_FILE_BYTES]).is_ok());
    }

    #[test]
    fn native_optimizer_rejects_empty_data() {
        assert!(optimize_pdf_native(Vec::new()).is_err());
    }

    #[test]
    fn native_optimizer_rejects_malformed_data() {
        assert!(optimize_pdf_native(b"not a pdf".to_vec()).is_err());
    }
}
