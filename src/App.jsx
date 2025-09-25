// App.jsx
import "./App.css";
import MainContent from "./Components/MainContent";
import {
  Container,
  ThemeProvider,
  CssBaseline,
  createTheme,
  Switch,
  GlobalStyles,
} from "@mui/material";
import { useMemo, useState, useEffect } from "react";

function App() {
  // اختار الوضع الافتراضي: من localStorage وإلا من إعداد النظام
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;
  const [mode, setMode] = useState(
    () => localStorage.getItem("mode") || (systemPrefersDark ? "dark" : "light")
  );

  // خزّن الاختيار ديال المستخدم
  useEffect(() => {
    localStorage.setItem("mode", mode);
  }, [mode]);

  // ثيم MUI حسب الوضع
  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* باش الخلفية والنص يبدلو حسب الثيم حتى إلا كان index.css كيحدد ألوان */}
      <GlobalStyles
        styles={(t) => ({
          body: {
            backgroundColor: t.palette.background.default,
            color: t.palette.text.primary,
          },
        })}
      />

      {/* سويتش التبديل (داكن/فاتح) */}
      <div
        style={{
          position: "fixed",
          top: 12,
          insetInlineEnd: 16,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ opacity: 0.8, fontSize: 14 }}>
          {mode === "dark" ? "داكن" : "فاتح"}
        </span>
        <Switch
          checked={mode === "dark"}
          onChange={(e) => setMode(e.target.checked ? "dark" : "light")}
          inputProps={{ "aria-label": "Toggle dark mode" }}
        />
      </div>

      <div
        style={{ display: "flex", justifyContent: "center", width: "100vw" }}
      >
        <Container maxWidth="xl">
          <MainContent />
        </Container>
      </div>
    </ThemeProvider>
  );
}

export default App;
