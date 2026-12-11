
import React, { useState } from "react";
import BuyActionWindow from "./BuyActionWindow";
import SellActionWindow from "./SellActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (uid) => {},
  closeBuyWindow: () => {},
  openSellWindow: (uid) => {},
  closeSellWindow: () => {},
});

export const GeneralContextProvider = (props) => {
  const [windowType, setWindowType] = useState("");
  const [selectedStockUID, setSelectedStockUID] = useState("");

  const openBuyWindow = (uid) => {
    setSelectedStockUID(uid);
    setWindowType("BUY");
  };

  const openSellWindow = (uid) => {
    setSelectedStockUID(uid);
    setWindowType("SELL");
  };

  const closeWindow = () => {
    setWindowType("");
    setSelectedStockUID("");
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow,
        closeBuyWindow: closeWindow,
        openSellWindow,
        closeSellWindow: closeWindow,
      }}
    >
      {props.children}

      {windowType === "BUY" && (
        <BuyActionWindow uid={selectedStockUID} />
      )}

      {windowType === "SELL" && (
        <SellActionWindow uid={selectedStockUID} />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
