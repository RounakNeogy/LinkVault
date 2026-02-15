export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1F1F1F",
        parchment: "#F5EFE6",
        vermillion: "#bc2f32",
        gold: "#C6A75E"
      },
      fontFamily: {
        dojo: ["Nunito", "Trebuchet MS", "Segoe UI", "sans-serif"],
        body: ["Nunito", "Trebuchet MS", "Segoe UI", "sans-serif"]
      },
      boxShadow: {
        stamp: "0 6px 0 rgba(90, 17, 19, 0.45), 0 10px 24px rgba(31, 31, 31, 0.15)"
      }
    }
  },
  plugins: []
};
