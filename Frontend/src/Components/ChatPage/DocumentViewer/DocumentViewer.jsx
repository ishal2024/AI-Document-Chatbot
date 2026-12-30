import PDFViewer from "./PDFViewer";
import TextViewer from "./TextViewer";
import DocxViewer from "./DocxViewer";

const DocumentViewer = ({ fileUrl, fileName , currentPage, setCurrentPage }) => {

  const extension = fileName?.split(".").pop()?.toLowerCase();

  switch (extension) {

    case "pdf":
      return <PDFViewer fileUrl={fileUrl} fileName={fileName} currentPage={currentPage} setCurrentPage={setCurrentPage} />;

    case "docx":
      return <DocxViewer fileUrl={fileUrl} fileName={fileName} />;

    case "txt":
    case "md":
    case "csv":
    case "json":
      return <TextViewer fileUrl={fileUrl} fileName={fileName} />;

    default:
      return (
        <div className="flex h-full items-center justify-center">
          <p>Preview not available</p>
        </div>
      );
  }
};

export default DocumentViewer;