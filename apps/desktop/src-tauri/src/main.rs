use lopdf::Document;
use serde::Serialize;

#[derive(Serialize)]
struct PdfInspection {
    page_count: usize,
    size_bytes: usize,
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
        .invoke_handler(tauri::generate_handler![inspect_pdf])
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
}
