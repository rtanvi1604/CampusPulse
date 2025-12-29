// Performance optimization for charts
class ChartPerformance {
    constructor() {
        this.charts = {};
        this.updateQueue = [];
        this.isProcessing = false;
    }
    
    // Debounce function to prevent rapid updates
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Throttle function to limit update rate
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // Optimize chart rendering
    optimizeChartRender(chartId, renderFunction) {
        const debouncedRender = this.debounce(renderFunction, 300);
        const throttledRender = this.throttle(renderFunction, 1000);
        
        return {
            debounced: debouncedRender,
            throttled: throttledRender
        };
    }
    
    // Memory cleanup for charts
    cleanupCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        this.charts = {};
    }
}

// Initialize performance optimizer
const chartPerformance = new ChartPerformance();

// Monitor scroll performance
let scrollTimeout;
window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        // Pause chart updates while scrolling
        document.querySelectorAll('canvas').forEach(canvas => {
            canvas.style.pointerEvents = 'none';
        });
        
        setTimeout(() => {
            document.querySelectorAll('canvas').forEach(canvas => {
                canvas.style.pointerEvents = 'auto';
            });
        }, 100);
    }, 50);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    chartPerformance.cleanupCharts();
});