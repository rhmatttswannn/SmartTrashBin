document.addEventListener("DOMContentLoaded", () => {
    // Simulated Bin Data
    const bins = [
        { id: "BIN-001", location: "Jl. Sudirman, Jakarta", level: 95, battery: 42, top: "25%", left: "45%" },
        { id: "BIN-002", location: "Taman Suropati", level: 100, battery: 15, top: "35%", left: "60%" },
        { id: "BIN-003", location: "Monas Area", level: 75, battery: 80, top: "50%", left: "55%" },
        { id: "BIN-004", location: "Bundaran HI", level: 85, battery: 65, top: "40%", left: "40%" },
        { id: "BIN-005", location: "Pasar Baru", level: 30, battery: 90, top: "15%", left: "70%" },
        { id: "BIN-006", location: "Kemang Raya", level: 15, battery: 95, top: "80%", left: "30%" },
        { id: "BIN-007", location: "Blok M Plaza", level: 60, battery: 55, top: "75%", left: "25%" },
        { id: "BIN-008", location: "Senayan City", level: 90, battery: 20, top: "60%", left: "35%" }
    ];

    const mapContainer = document.getElementById("mapContainer");
    const binList = document.getElementById("binList");

    // Helper function to determine status color
    const getStatus = (level) => {
        if (level >= 80) return "red";
        if (level >= 50) return "yellow";
        return "green";
    };

    const getStatusText = (level) => {
        if (level >= 80) return "Full";
        if (level >= 50) return "Medium";
        return "Safe";
    };

    const getStatusClass = (level) => {
        if (level >= 80) return "full";
        if (level >= 50) return "medium";
        return "empty";
    };

    // Render Map Markers
    bins.forEach(bin => {
        const status = getStatus(bin.level);
        
        const marker = document.createElement("div");
        marker.className = `map-marker ${status}`;
        marker.style.top = bin.top;
        marker.style.left = bin.left;
        
        let icon = "fa-trash";
        if (status === "red") icon = "fa-circle-exclamation";
        if (status === "green") icon = "fa-check";

        marker.innerHTML = `<i class="fa-solid ${icon}"></i>`;
        
        marker.title = `${bin.id} - ${bin.level}% Full`;
        mapContainer.appendChild(marker);
    });

    // Render Bin List (Sorted by level descending)
    const sortedBins = [...bins].sort((a, b) => b.level - a.level);

    sortedBins.forEach(bin => {
        const statusColor = getStatus(bin.level);
        const statusText = getStatusText(bin.level);
        const statusClass = getStatusClass(bin.level);

        const binEl = document.createElement("div");
        binEl.className = "bin-item";
        
        binEl.innerHTML = `
            <div class="bin-item-header">
                <div>
                    <div class="bin-name">${bin.id}</div>
                    <div class="bin-location"><i class="fa-solid fa-location-dot"></i> ${bin.location}</div>
                </div>
                <div class="bin-status-badge ${statusClass}">${statusText}</div>
            </div>
            <div class="progress-container">
                <div class="progress-info">
                    <span>Capacity</span>
                    <span>${bin.level}%</span>
                </div>
                <div class="progress-bar-bg">
                    <div class="progress-bar ${statusColor}" style="width: 0%" data-width="${bin.level}%"></div>
                </div>
            </div>
            <div class="bin-footer">
                <span><i class="fa-solid fa-battery-half"></i> Battery: ${bin.battery}%</span>
                <span>Updated: Just now</span>
            </div>
        `;
        
        binList.appendChild(binEl);
    });

    // Animate progress bars after a short delay
    setTimeout(() => {
        const bars = document.querySelectorAll(".progress-bar");
        bars.forEach(bar => {
            bar.style.width = bar.getAttribute("data-width");
        });
    }, 300);
});
