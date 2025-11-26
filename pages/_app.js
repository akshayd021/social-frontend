import { useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import store, { persistor as persistedPersistor } from "../redux/store";
import "../styles/globals.css";
import Nav from "../components/Nav";
import { useRouter } from "next/router";

function MyApp({ Component, pageProps }) {
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();
  useEffect(() => {
    setIsClient(true);
  }, []);



  const persistor = isClient ? persistedPersistor : null;

  return (
    <ThemeProvider attribute="class">
      <Provider store={store}>
        {router.pathname !== "/login" && <Nav />}

        {persistor ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={router.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <PersistGate loading={null} persistor={persistor}>
                <Component {...pageProps} />
              </PersistGate>
            </motion.div>
          </AnimatePresence>
        ) : (
          <Component {...pageProps} />
        )}
      </Provider>
    </ThemeProvider>
  );
}

export default MyApp;
