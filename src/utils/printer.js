// Utility for handling print operations
// In Electron, we can use the built-in print functionality or libraries like react-to-print

export const printInvoice = (contentRef) => {
    if (contentRef.current) {
        // This is a placeholder for more complex print logic if needed
        // For now, we rely on react-to-print hook in the components
        console.log("Printing invoice...");
    }
};
