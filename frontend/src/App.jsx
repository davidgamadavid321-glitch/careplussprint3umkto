import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { addNfcTagListener, consumeLastNfcTag, isNativeAndroid } from "./lib/carePlusNative";

const CAREPLUS_NFC_EVENT = "careplus:nfc-tag";
const CAREPLUS_PENDING_NFC_TAG_KEY = "careplus:pendingNfcTag";

function persistPendingNfcTag(tag) {
  try {
    window.sessionStorage.setItem(CAREPLUS_PENDING_NFC_TAG_KEY, JSON.stringify(tag));
  } catch {
    // sessionStorage may be unavailable in embedded webviews; the live event still carries the tag.
  }
}

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNativeAndroid()) return undefined;

    let isMounted = true;
    let nfcListener;

    function routeToMissionsWithTag(tag) {
      if (!tag || (!tag.totemId && !tag.token && !tag.payload)) return;

      persistPendingNfcTag(tag);
      window.dispatchEvent(new CustomEvent(CAREPLUS_NFC_EVENT, { detail: tag }));
      navigate("/missoes");
    }

    consumeLastNfcTag()
      .then((response) => {
        if (isMounted) routeToMissionsWithTag(response?.tag);
      })
      .catch((error) => {
        console.error("Erro ao consumir NFC pendente:", error);
      });

    addNfcTagListener(routeToMissionsWithTag)
      .then((listener) => {
        nfcListener = listener;
      })
      .catch((error) => {
        console.error("Erro ao escutar NFC global:", error);
      });

    return () => {
      isMounted = false;
      nfcListener?.remove?.();
    };
  }, [navigate]);

  return <AppRoutes />;
}

export default App;
