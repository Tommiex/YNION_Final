<script>
    // 1. Declare a prop for the server URL and the PDF file path
    export let pdfjsServerUrl = 'http://localhost:8888'; // Replace with your actual PDF.js server base URL
    export let pdfUrl; // URL of the PDF file to display
    
    // 2. Compute the full URL for the viewer.html with the file parameter
    $: viewerSrc = `${pdfjsServerUrl}/web/viewer.html?file=${encodeURIComponent(pdfUrl)}`;
    console.log("from PDFViewer: " + viewerSrc)
    console.log("from PDFViewer: " + pdfUrl)
    // Optional: Add styling variables
    export let height = '800px';
    export let width = '100%';
</script>

<div class="pdf-container" style="height: {height}; width: {width};">
    <iframe 
        title="PDF Viewer" 
        src={viewerSrc} 
        width="100%" 
        height="100%" 
        frameborder="0"
    >
        <p>Your browser does not support iframes.</p>
    </iframe>
</div>

<style>
    .pdf-container {
        /* Add any container styles here */
        border: 1px solid #ccc;
    }
</style>