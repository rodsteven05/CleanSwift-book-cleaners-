import React from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <div className="h-1/2 w-1/2">
        <DotLottieReact
          src="https://lottie.host/1cbed553-587b-454d-a0e4-14dce856c35a/4N4O91B0CW.lottie"
          loop
          autoplay
        />
      </div>
    </div>
  );
};

export default Loader;
