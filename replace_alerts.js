const fs = require("fs");
const path = require("path");

const directoryPath = "c:\\Users\\HP\\OneDrive\\Desktop\\SRI ANAGHA\\frontend\\frontend";

fs.readdir(directoryPath, function (err, files) {
    if (err) {
        return console.log("Unable to scan directory: " + err);
    } 

    files.forEach(function (file) {
        if (file.endsWith(".js") && file !== "comman.js" && file !== "replace_alerts.js") {
            const filePath = path.join(directoryPath, file);
            let content = fs.readFileSync(filePath, "utf8");
            
            let updatedContent = content.replace(/alert\((.*)\);/g, (match, p1) => {
                // Heuristics for determining toast type
                let lowercaseMsg = p1.toLowerCase();
                let type = "success"; // default for things like "added to cart"
                
                if (lowercaseMsg.includes("error") || lowercaseMsg.includes("failed") || lowercaseMsg.includes("fail") || lowercaseMsg.includes("invalid") || lowercaseMsg.includes("not found") || lowercaseMsg.includes("problem") || lowercaseMsg.includes("wrong") || lowercaseMsg.includes("not loaded") || lowercaseMsg.includes("Unauthorized") || lowercaseMsg.includes("empty cart")) {
                    type = "error";
                } else if (lowercaseMsg.includes("please")) {
                    type = "warning";
                }

                return `showToast(${p1}, "${type}");`;
            });
            
            if (content !== updatedContent) {
                fs.writeFileSync(filePath, updatedContent, "utf8");
                console.log(`Updated ${file}`);
            }
        }
    });
});
