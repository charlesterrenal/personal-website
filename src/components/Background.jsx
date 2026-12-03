import { lazy, Suspense } from "react";

const BackgroundParticles = lazy(() => import("./BackgroundParticles"));

// reduced-motion visitors never download the particles bundle
const Background = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? null : (
    <Suspense fallback={null}>
      <BackgroundParticles />
    </Suspense>
  );

export default Background;
