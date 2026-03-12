/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cae: {
          bg: "#FAFAFA",
          card: "#FFFFFF",
          shared: "#F5F5F5",
          "branch-a": "#E74C3C",
          "branch-b": "#3498DB",
          "branch-c": "#2ECC71",
          "branch-d": "#F39C12",
          fork: "#8E44AD",
          bookmark: "#F1C40F",
          edge: "#BDC3C7",
          "edge-transplant": "#95A5A6",
          error: "#E74C3C",
          warning: "#F39C12",
        },
      },
      fontSize: {
        "node-title": "13px",
        "node-summary": "11px",
        "msg-content": "14px",
        "branch-label": "12px",
        "diff-heading": "14px",
        toolbar: "13px",
      },
      animation: {
        "node-in": "nodeIn 200ms ease-out",
        "branch-out": "branchOut 300ms ease-out",
        "panel-up": "panelUp 200ms ease-in-out",
        "cross-fade": "crossFade 150ms ease",
      },
      keyframes: {
        nodeIn: {
          "0%": { opacity: "0", transform: "scale(0.8)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        branchOut: {
          "0%": { opacity: "0", transform: "translateY(-10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        panelUp: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        crossFade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
