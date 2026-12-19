use lopdf::Document;
use serde::Serialize;

#[derive(Serialize)]
struct PdfInspection {
    page_count: usize,
    size_bytes: usize,
}

#[tauri::command]
fn optimize_pdf_native(data: Vec<u8>) -> Result<Vec<u8>, String> {
    if data.is_empty() {
        return Err("The selected PDF is empty.".into());
    }
    let mut document = Document::load_mem(&data)
        .map_err(|error| format!("Could not read this PDF: {error}"))?;
    if document.get_pages().is_empty() {
        return Err("This PDF does not contain any pages.".into());
    }
    document.compress();
    let mut output = Vec::new();
    document.save_to(&mut output)
        .map_err(|error| format!("Could not write the optimized PDF: {error}"))?;
    if output.is_empty() {
        return Err("The optimized PDF output is empty.".into());
    }
    Ok(output)
}

#[tauri::command]
fn inspect_pdf(data: Vec<u8>) -> Result<PdfInspection, String> {
    if data.is_empty() {
        return Err("The selected PDF is empty.".into());
    }
    let document = Document::load_mem(&data)
        .map_err(|error| format!("Could not read this PDF: {error}"))?;
    let page_count = document.get_pages().len();
    if page_count == 0 {
        return Err("This PDF does not contain any pages.".into());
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
    fn native_optimizer_rejects_empty_data() {
        assert!(optimize_pdf_native(Vec::new()).is_err());
    }

    #[test]
    fn native_optimizer_rejects_malformed_data() {
        assert!(optimize_pdf_native(b"not a pdf".to_vec()).is_err());
    }
}
