"use client";

import type { CSSProperties, ReactNode } from "react";
import { Wobble } from "@/components/text/wobble";
import { Blueprint } from "@/components/text/blueprint";
import { BlurReveal } from "@/components/text/blur-reveal";
import { Resolve } from "@/components/text/resolve";
import { RollReveal } from "@/components/text/roll-reveal";
import { Typewriter } from "@/components/text/typewriter";
import { Shapeshift } from "@/components/text/shapeshift";
import { HeatMorph } from "@/components/text/heat-morph";
import { Swarm } from "@/components/text/swarm";
import { GravityType } from "@/components/text/gravity-type";
import { LiquidType } from "@/components/text/liquid-type";
import { LensParagraph } from "@/components/text/lens-paragraph";
import { WeightWave } from "@/components/text/weight-wave";
import { GooMorph } from "@/components/text/goo-morph";
import { ReadAlong } from "@/components/text/read-along";
import { KineticBuild } from "@/components/text/kinetic-build";
import { TextReveal } from "@/components/text/text-reveal";
import { TextMorph } from "@/components/text/text-morph";
import { Signature } from "@/components/text/signature";
import { AnnotatedText } from "@/components/text/annotated-text";
import { EchoText } from "@/components/text/echo-text";
import { FoldText } from "@/components/text/fold-text";
import { StrokeText } from "@/components/text/stroke-text";
import { WarpText } from "@/components/text/warp-text";
import { ParticleText } from "@/components/text/particle-text";
import { TechText } from "@/components/text/tech-text";
import { StaggerFromEdges } from "@/components/text/stagger-from-edges";
import { StaggerFromCenter } from "@/components/text/stagger-from-center";
import { SharedAxisZ } from "@/components/text/shared-axis-z";
import { LineByLineSlide } from "@/components/text/line-by-line-slide";
import { DepthParallaxWords } from "@/components/text/depth-parallax-words";
import { PerWordCrossfade } from "@/components/text/per-word-crossfade";
import { ShimmerSweep } from "@/components/text/shimmer-sweep";
import { RansomNote } from "@/components/text/ransom-note";
import { KineticText } from "@/components/text/kinetic-text";
import { Text3DFlip } from "@/components/text/text-3d-flip";
import { MorphingText } from "@/components/text/morphing-text";
import { LineShadowText } from "@/components/text/line-shadow-text";
import { ComicText } from "@/components/text/comic-text";
import { TopDownLetters } from "@/components/text/top-down-letters";
import { TextRepel } from "@/components/text/text-repel";
import { LetterCascade } from "@/components/text/letter-cascade";
import { PixelRevealText } from "@/components/text/pixel-reveal-text";
import { ScrollManifesto } from "@/components/text/scroll-manifesto";
import { ScrollTextReveal } from "@/components/text/scroll-text-reveal";
import { GooeyTextReveal } from "@/components/text/gooey-text-reveal";
import { FlipText } from "@/components/text/flip-text";
import { WordsPreloader } from "@/components/text/words-preloader";

export type Values = Record<string, string | number | boolean>;

const big: CSSProperties = { fontSize: "clamp(2.6rem, 9vw, 6rem)" };

const list = (value: unknown, fallback: string[]) => {
  if (typeof value !== "string" || !value.trim()) return fallback;
  return value.split(",").map((item) => item.trim()).filter(Boolean);
};

const RocketIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="inline-block size-[0.9em] align-[-0.08em]"
  >
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </svg>
);

const SparkIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="inline-block size-[0.9em] align-[-0.08em]"
  >
    <path d="M9.9 15.5A2 2 0 0 0 8.5 14.1l-6.1-1.6a.5.5 0 0 1 0-1L8.5 9.9A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1l-6.1 1.6a2 2 0 0 0-1.4 1.4l-1.6 6.1a.5.5 0 0 1-1 0z" />
  </svg>
);

const ScrollBox = ({ children, tall = false }: { children: ReactNode; tall?: boolean }) => (
  <div
    className="w-full overflow-y-auto overscroll-contain rounded-xl bg-foreground/[0.02] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]"
    style={{ height: tall ? 300 : 280 }}
  >
    <div style={{ height: 260 }} />
    <div className="px-3">{children}</div>
    <div style={{ height: 420 }} />
  </div>
);

const LensIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="mx-[0.15em] inline-block size-[0.85em] fill-current align-[-0.08em]"
  >
    <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" />
  </svg>
);

export function Demo({
  slug,
  values = {},
  variant,
}: {
  slug: string;
  values?: Values;
  variant?: string;
}) {
  const v = values;
  const text = String(v.text ?? "");

  if (variant === "wobble-brand") {
    return (
      <Wobble
        text="swash"
        color="var(--brand)"
        weight={800}
        amount={1.2}
        className="h-48 w-full"
        style={big}
      />
    );
  }
  if (variant === "wobble-lines") {
    return (
      <Wobble
        text={"Make it feel\nright"}
        weight={800}
        amount={0.9}
        maxSize={52}
        className="h-48 w-full"
      />
    );
  }
  if (variant === "blueprint-ink") {
    return <Blueprint text="Draft" accent="#3d6bff" size={110} />;
  }
  if (variant === "blur-letters") {
    return (
      <BlurReveal
        text="Letter by letter, out of the blur."
        by="letter"
        blur={14}
        stagger={0.02}
        className="max-w-xl text-center text-3xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "roll-letters") {
    return (
      <RollReveal
        text="Letter by letter."
        by="letter"
        roll={55}
        stagger={0.03}
        className="text-4xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "gravity-float") {
    return (
      <GravityType
        text="Gravity"
        gravity={1100}
        bounce={0.62}
        spin={1.4}
        className="text-6xl font-extrabold tracking-tight"
      />
    );
  }
  if (variant === "lens-small") {
    return (
      <LensParagraph size={110} zoom={1.9} className="mx-auto max-w-sm py-4 text-center">
        Hover this line <LensIcon /> and the glass reads the words under it.
      </LensParagraph>
    );
  }
  if (variant === "liquid-slow") {
    return (
      <LiquidType
        words={["Liquid", "Molten"]}
        speed={0.55}
        intensity={22}
        className="text-6xl font-bold tracking-tight"
      />
    );
  }
  if (variant === "echo-outline") {
    return (
      <EchoText
        text="Echo"
        echoes={16}
        offset={26}
        echoStyle="outline"
        tint="#a78bfa"
        fontSize="clamp(2.4rem, 8vw, 4.5rem)"
      />
    );
  }
  if (variant === "echo-emoji") {
    return (
      <EchoText
        text="Ship it fast"
        echoes={14}
        offset={30}
        direction="diagonal"
        fontSize="clamp(2.4rem, 8vw, 4.5rem)"
      />
    );
  }
  if (variant === "echo-drift") {
    return (
      <EchoText
        text="Drift"
        echoes={14}
        mode="entrance"
        trail="auto"
        offset={30}
        fontSize="clamp(2.4rem, 8vw, 4.5rem)"
      />
    );
  }
  if (variant === "fold-emoji") {
    return (
      <FoldText
        text="Party time"
        foldStyle="paper"
        hinge="top"
        fontSize={64}
        stagger={0.03}
      />
    );
  }
  if (variant === "fold-blinds") {
    return <FoldText text="Blinds" foldStyle="blinds" hinge="top" fontSize={72} duration={0.8} stagger={0.06} />;
  }
  if (variant === "fold-hover") {
    return <FoldText text="Hover" trigger="hover" hoverRefold refoldAngle={55} fontSize={72} />;
  }
  if (variant === "stroke-emoji") {
    return (
      <StrokeText
        text="Love the code"
        strokeColor="#38bdf8"
        fontSize={72}
        drawDuration={2}
        letterSpacing={0}
      />
    );
  }
  if (variant === "stroke-dotted") {
    return (
      <StrokeText
        text="Outline"
        strokeStyle="dotted"
        fillMode="none"
        strokeColor="#38bdf8"
        fontSize={96}
        drawDuration={2}
      />
    );
  }
  if (variant === "stroke-hover") {
    return (
      <StrokeText text="Hover" trigger="hover" hoverRedraw fillMode="fade" fontSize={96} />
    );
  }
  if (variant === "warp-pinch") {
    return (
      <WarpText
        text="Pinch"
        lens="pinch"
        pointerStrength={0.7}
        className="h-36 w-full"
        fontSize="clamp(2rem, 7vw, 4rem)"
      />
    );
  }
  if (variant === "warp-chromatic") {
    return (
      <WarpText
        text="Chromatic"
        chromatic={0.8}
        warpStrength={0.12}
        className="h-36 w-full"
        fontSize="clamp(1.8rem, 6vw, 3.4rem)"
      />
    );
  }
  if (variant === "particle-square") {
    return (
      <ParticleText
        text="Dust"
        shape="square"
        density={3}
        highlightMode="tone"
        className="h-40 w-full"
        fontSize="clamp(2.4rem, 8vw, 4.5rem)"
      />
    );
  }
  if (variant === "particle-scan") {
    return (
      <ParticleText
        text="Scan"
        intro="scan"
        className="h-40 w-full"
        fontSize="clamp(2.4rem, 8vw, 4.5rem)"
      />
    );
  }
  if (variant === "tech-guides") {
    return <TechText text="Guides" guides reach={260} className="h-40 w-full" fontSize={110} />;
  }
  if (variant === "tech-dotted") {
    return (
      <TechText
        text="Dotted"
        lineStyle="dotted"
        strokeWidth={2.5}
        sweep={false}
        className="h-40 w-full"
        fontSize={110}
      />
    );
  }
  if (variant === "kinetic-icons") {
    return (
      <KineticBuild
        phrases={[
          ["Ship", <RocketIcon key="a" />, "faster"],
          ["Build", <SparkIcon key="b" />, "calmer"],
          ["Make", <RocketIcon key="c" />, "it yours"],
        ]}
        direction="left"
        interval={2500}
        className="text-[clamp(1.6rem,5vw,2.8rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "stagger-edges-icons") {
    return (
      <StaggerFromEdges
        text="Ship it fast"
        from="edges"
        stagger={26}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "stagger-center-icons") {
    return (
      <StaggerFromCenter
        text="Make it count"
        from="center"
        stagger={26}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shared-axis-icons") {
    return (
      <SharedAxisZ
        phrases={[
          ["Ship", <RocketIcon key="a" />, "faster"],
          ["Build", <SparkIcon key="b" />, "calmer"],
          ["Make", <RocketIcon key="c" />, "it yours"],
        ]}
        interval={2500}
        className="text-[clamp(1.6rem,5vw,2.8rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "line-slide-icons") {
    return (
      <LineByLineSlide
        text={"Ship it\nBuild it\nMake it yours"}
        from="left"
        stagger={120}
        loop
        className="text-[clamp(1.7rem,5vw,2.8rem)] font-semibold leading-[1.2] tracking-tight"
      />
    );
  }
  if (variant === "depth-icons") {
    return (
      <DepthParallaxWords
        text={["Ship", "it", <RocketIcon key="r" />, "deeper"]}
        from="bottom"
        stagger={80}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "crossfade-icons") {
    return (
      <PerWordCrossfade
        text={["Every", "icon", <SparkIcon key="s" />, "fades", "in"]}
        from="bottom"
        stagger={80}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shimmer-icons") {
    return (
      <ShimmerSweep
        text="Soft shine over the words"
        from="left"
        blur={10}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "ransom-emoji") {
    return (
      <RansomNote
        text="Cut it out"
        animate="jitter"
        intensity={0.7}
        seed={3}
        className="text-[clamp(1.7rem,5.5vw,2.8rem)] font-semibold"
      />
    );
  }
  if (variant === "kinetic-emoji") {
    return (
      <KineticText
        text="Ship it fast"
        direction="both"
        className="justify-center text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "flip-emoji") {
    return (
      <Text3DFlip
        text="Ship it"
        direction="right"
        stagger={60}
        className="justify-center text-[clamp(1.5rem,5vw,2.6rem)] font-semibold"
      />
    );
  }
  if (variant === "morph-emoji") {
    return (
      <MorphingText
        texts={["Design", "Motion", "Magic"]}
        style={{ fontSize: "clamp(1.6rem,5vw,2.8rem)" }}
      />
    );
  }
  if (variant === "line-shadow-emoji") {
    return (
      <div className="text-center">
        <LineShadowText
          shadowColor="#ff5c38"
          className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold italic"
        >
          Ship it
        </LineShadowText>
      </div>
    );
  }
  if (variant === "comic-emoji") {
    return <ComicText text="Boom" fontSize={3} loop />;
  }
  if (variant === "topdown-emoji") {
    return (
      <TopDownLetters
        text="Drop it"
        from="top"
        stagger={70}
        loop
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "repel-emoji") {
    return (
      <TextRepel
        text="Push the words"
        radius={140}
        strength={55}
        className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "cascade-emoji") {
    return (
      <LetterCascade
        text="Hover me"
        direction="up"
        stagger={50}
        className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold tracking-tight"
      />
    );
  }
  if (variant === "pixel-emoji") {
    return (
      <ScrollBox tall>
        <PixelRevealText text="Spark the pixels" fontSize={38} pixelSize={4} noiseStrength={0.45} />
      </ScrollBox>
    );
  }
  if (variant === "manifesto-emoji") {
    return (
      <ScrollBox tall>
        <ScrollManifesto
          text="Move with care and build the rest"
          highlight={["with care"]}
          scrollLength={2}
        />
      </ScrollBox>
    );
  }
  if (variant === "scroll-reveal-words") {
    return (
      <ScrollBox tall>
        <ScrollTextReveal
          text="Scroll and the words arrive one after another"
          splitBy="word"
          className="text-xl font-medium tracking-tight"
        />
      </ScrollBox>
    );
  }
  if (variant === "gooey-emoji") {
    return (
      <GooeyTextReveal
        text="Soft edges, then sharp letters."
        mode="scroll"
        blurAmount={0.5}
        className="max-w-md text-xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "flip-text-emoji") {
    return (
      <FlipText
        text="Flip it"
        duration={2.4}
        className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold"
      />
    );
  }
  if (variant === "preloader-emoji") {
    return (
      <div className="w-full">
        <WordsPreloader
          words={["Hello", "bonjour", "Ciao", "Hallå"]}
          duration={2600}
          className="h-[280px]"
        >
          <span className="text-lg font-semibold tracking-tight">Your landing page</span>
        </WordsPreloader>
      </div>
    );
  }
  if (variant === "wobble-emoji") {
    return <Wobble text="Hi 🙂" maxSize={64} className="h-40 w-full" />;
  }
  if (variant === "wobble-icons") {
    return <Wobble text="Ship it {check}" maxSize={64} className="h-40 w-full" />;
  }
  if (variant === "blueprint-emoji") {
    return <Blueprint text="Swash 🙂" size={96} />;
  }
  if (variant === "blueprint-icons") {
    return <Blueprint text="Blue Print {zap}" size={84} />;
  }
  if (variant === "blueprint-two") {
    return <Blueprint text="Blue Print" subtext="Type that draws itself" size={84} />;
  }
  if (variant === "blueprint-big") {
    return <Blueprint text="Blue Print" size={132} direction="middle" />;
  }
  if (variant === "blur-emoji") {
    return (
      <BlurReveal
        text="Make it feel human 🙂"
        by="word"
        className="w-full text-center text-4xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "blur-icons") {
    return (
      <BlurReveal
        text="Ship it today {check}"
        by="word"
        className="w-full text-center text-4xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "blur-left") {
    return (
      <BlurReveal
        text="Each piece slides in from the left."
        from="left"
        blur={8}
        className="max-w-md text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "resolve-forward") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship"
        direction="forward"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "resolve-reverse") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship"
        direction="reverse"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "resolve-middle") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship"
        direction="middle"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "resolve-in") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship"
        mode="in"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "resolve-out") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship"
        mode="out"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "resolve-emoji") {
    return (
      <Resolve
        text="Reviewed 6 files all clean ready to ship 🙂"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "roll-emoji") {
    return (
      <RollReveal
        text="Roll in the words 🙂"
        by="letter"
        className="max-w-md text-center text-3xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "resolve-icons") {
    return (
      <Resolve
        text="Ready to ship {zap}"
        className="w-full text-center text-lg leading-relaxed"
      />
    );
  }
  if (variant === "roll-icons") {
    return (
      <RollReveal
        text="Roll in the words {arrow}"
        by="letter"
        className="max-w-md text-center text-3xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "roll-right") {
    return (
      <RollReveal
        text="Each piece rolls in from the right."
        from="right"
        className="max-w-md text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-emoji") {
    return (
      <Typewriter
        text="Typing feels human 🙂"
        caret="block"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-list") {
    return (
      <Typewriter
        text={["Build faster.", "Ship calmer.", "Sleep better."]}
        className="w-full whitespace-nowrap text-center text-3xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "swarm-icons") {
    return <Swarm shapes={["Built {check}", "To last {zap}"]} hold={2600} className="h-64 w-full" />;
  }
  if (variant === "swarm-emoji") {
    return <Swarm shapes={["Calm 🙂", "Clear 👍"]} hold={2600} className="h-64 w-full" />;
  }
  if (variant === "swarm-words") {
    return <Swarm shapes={["Hello", "Swarm"]} hold={2600} className="h-64 w-full" />;
  }
  if (variant === "heat-icons") {
    return (
      <HeatMorph
        text="Built to last 🙂"
        direction="middle"
        className="h-32 w-full"
        style={{ fontSize: 40 }}
      />
    );
  }
  if (variant === "heat-mark") {
    return (
      <HeatMorph
        text="Ship it {check}"
        direction="middle"
        className="h-32 w-full"
        style={{ fontSize: 40 }}
      />
    );
  }
  if (variant === "heat-left") {
    return (
      <HeatMorph text="Heat Morph" direction="left" className="h-32 w-full" style={{ fontSize: 44 }} />
    );
  }
  if (variant === "heat-out") {
    return (
      <HeatMorph text="Cooling out" mode="out" direction="right" className="h-32 w-full" style={{ fontSize: 44 }} />
    );
  }
  if (variant === "shapeshift-reverse") {
    return (
      <Shapeshift
        text="Shape Shift"
        direction="reverse"
        className="w-full text-center font-sans text-4xl font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shapeshift-middle") {
    return (
      <Shapeshift
        text="Shape Shift"
        direction="middle"
        className="w-full text-center font-sans text-4xl font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shapeshift-emoji") {
    return (
      <Shapeshift
        text="Shape Shift 🙂"
        className="w-full text-center font-sans text-4xl font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shapeshift-icons") {
    return (
      <Shapeshift
        text="Built to last {arrow}"
        direction="middle"
        className="w-full text-center font-sans text-4xl font-semibold tracking-tight"
      />
    );
  }
  if (variant === "shapeshift-out") {
    return (
      <Shapeshift
        text="Watch it go"
        mode="out"
        className="w-full text-center font-sans text-4xl font-semibold tracking-tight"
      />
    );
  }
  if (variant === "typewriter-icons") {
    return (
      <Typewriter
        text="Ship it in one click {ring}"
        caret="bar"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-two") {
    return (
      <Typewriter
        text={"One line at a time.\nThen the next line."}
        caret="bar"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-top") {
    return (
      <Typewriter
        text="Each letter drops in from above."
        from="top"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-left") {
    return (
      <Typewriter
        text="Each letter slides in from the left."
        from="left"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }
  if (variant === "typewriter-out") {
    return (
      <Typewriter
        text={["Typed in. Then taken back out.", "Clean exit, every time."]}
        from="right"
        mode="out"
        className="w-full whitespace-nowrap text-center text-2xl font-medium tracking-tight"
      />
    );
  }

  switch (slug) {
    case "wobble":
      return (
        <Wobble
          text={text || "swash"}
          weight={Number(v.weight ?? 800)}
          amount={Number(v.amount ?? 1)}
          scale={Number(v.scale ?? 1)}
          speed={Number(v.speed ?? 1)}
          axis={(v.axis as "both" | "horizontal" | "vertical") ?? "both"}
          interactive={Boolean(v.interactive ?? true)}
          className="h-56 w-full"
          style={big}
        />
      );
    case "blueprint":
      return (
        <Blueprint
          text={text || "Swash"}
          size={Number(v.size ?? 120)}
          speed={Number(v.speed ?? 1)}
          stagger={Number(v.stagger ?? 0.09)}
          direction={(v.direction as "left" | "right" | "middle") ?? "left"}
          guides={Boolean(v.guides ?? true)}
        />
      );
    case "blur-reveal":
      return (
        <BlurReveal
          key={`${String(v.by)}-${String(v.from)}-${String(v.mode)}`}
          text={text}
          by={(v.by as "word" | "letter") ?? "word"}
          from={(v.from as "top" | "bottom" | "left" | "right" | "middle" | "none") ?? "bottom"}
          mode={(v.mode as "in" | "out") ?? "in"}
          blur={Number(v.blur ?? 10)}
          stagger={Number(v.stagger ?? 0.045)}
          duration={Number(v.duration ?? 0.7)}
          className="max-w-xl text-center text-3xl font-medium tracking-tight"
        />
      );
    case "resolve":
      return (
        <Resolve
          text={text}
          speed={Number(v.speed ?? 10)}
          blur={Number(v.blur ?? 8)}
          spread={Number(v.spread ?? 6)}
          haze={Number(v.haze ?? 0.32)}
          direction={(v.direction as "forward" | "reverse" | "middle") ?? "forward"}
          mode={(v.mode as "in" | "out") ?? "in"}
          className="w-full text-center text-xl leading-relaxed"
        />
      );
    case "roll-reveal":
      return (
        <RollReveal
          key={`${String(v.by)}-${String(v.from)}-${String(v.mode)}`}
          text={text}
          by={(v.by as "word" | "letter") ?? "word"}
          from={(v.from as "top" | "bottom" | "left" | "right" | "middle") ?? "bottom"}
          mode={(v.mode as "in" | "out") ?? "in"}
          roll={Number(v.roll ?? 35)}
          stagger={Number(v.stagger ?? 0.05)}
          duration={Number(v.duration ?? 0.8)}
          className="max-w-xl text-center font-sans text-3xl font-medium tracking-tight"
        />
      );
    case "typewriter":
      return (
        <Typewriter
          key={`${String(v.from)}-${String(v.mode)}`}
          text={text}
          from={(v.from as "top" | "bottom" | "left" | "right" | "middle") ?? "middle"}
          mode={(v.mode as "in" | "out") ?? "in"}
          caret={(v.caret as "bar" | "block" | "underscore" | "none") ?? "bar"}
          speed={Number(v.speed ?? 55)}
          humanize={Boolean(v.humanize ?? true)}
          className="w-full text-center font-sans text-2xl font-medium tracking-tight"
        />
      );
    case "shapeshift":
      return (
        <Shapeshift
          key={`${String(v.direction)}-${String(v.mode)}`}
          text={text || "Shape Shift"}
          direction={(v.direction as "forward" | "reverse" | "middle") ?? "forward"}
          mode={(v.mode as "in" | "out") ?? "in"}
          speed={Number(v.speed ?? 1)}
          stagger={Number(v.stagger ?? 0.05)}
          loop={Boolean(v.loop ?? true)}
          className="w-full text-center font-sans text-5xl font-semibold tracking-tight"
        />
      );
    case "heat-morph":
      return (
        <HeatMorph
          key={`${String(v.direction)}-${String(v.mode)}`}
          text={text || "Heat Morph"}
          heat={Number(v.heat ?? 0.8)}
          speed={Number(v.speed ?? 1)}
          direction={(v.direction as "left" | "right" | "middle") ?? "middle"}
          mode={(v.mode as "in" | "out") ?? "in"}
          className="h-40 w-full"
          style={big}
        />
      );
    case "swarm":
      return (
        <Swarm
          shapes={(text || "Swarm, Motion").split(",").map((s) => s.trim()).filter(Boolean)}
          grid={Number(v.grid ?? 4)}
          reach={Number(v.reach ?? 70)}
          hold={Number(v.hold ?? 3200)}
          sweep={Number(v.sweep ?? 700)}
          weight={Number(v.weight ?? 800)}
          dither={Boolean(v.dither ?? true)}
          className="h-72 w-full"
        />
      );
    case "gravity-type":
      return (
        <GravityType
          text={text || "GRAVITY"}
          gravity={Number(v.gravity ?? 2200)}
          bounce={Number(v.bounce ?? 0.42)}
          spin={Number(v.spin ?? 1)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(2rem,7.5vw,5rem)] font-extrabold tracking-tight"
        />
      );
    case "liquid-type":
      return (
        <LiquidType
          words={list(v.words, ["Liquid", "Molten", "Fluid", "Viscous"])}
          speed={Number(v.speed ?? 1)}
          intensity={Number(v.intensity ?? 14)}
          className="text-[clamp(2.6rem,9vw,6rem)] font-bold tracking-tight"
        />
      );
    case "lens-paragraph":
      return (
        <LensParagraph
          zoom={Number(v.zoom ?? 1.45)}
          size={Number(v.size ?? 150)}
          className="mx-auto max-w-md py-6 text-center"
        >
          Good motion <LensIcon /> is the part of a design that people feel before they read it. The words stay
          still <LensIcon /> and the lens does the talking.
        </LensParagraph>
      );
    case "weight-wave":
      return (
        <WeightWave
          text={text || "Weight wave"}
          low={Number(v.low ?? 200)}
          high={Number(v.high ?? 900)}
          speed={Number(v.speed ?? 1)}
          className="text-[clamp(2.2rem,7vw,4.5rem)] tracking-tight"
        />
      );
    case "goo-morph":
      return (
        <GooMorph
          words={list(v.words, ["Blend", "Merge", "Bloom"])}
          goo={Number(v.goo ?? 6)}
          speed={Number(v.speed ?? 1)}
          className="text-[clamp(2.6rem,9vw,6rem)] font-bold tracking-tight"
        />
      );
    case "read-along": {
      const words = (
        text || "Good motion is the part of a design that people feel before they ever stop to read it"
      )
        .split(/\s+/)
        .filter(Boolean);
      const nodes: ReactNode[] = [];
      words.forEach((word, i) => {
        nodes.push(word);
        if (i === 0 || i === 6 || i === 12) nodes.push(<LensIcon key={`icon-${i}`} />);
      });
      return (
        <ReadAlong
          wpm={Number(v.wpm ?? 240)}
          loop={Boolean(v.loop ?? true)}
          className="mx-auto max-w-2xl"
        >
          {nodes}
        </ReadAlong>
      );
    }
    case "kinetic-build":
      return (
        <KineticBuild
          phrases={list(v.phrases, ["Make it simple", "Make it useful", "Make it yours"])}
          direction={(v.direction as "right" | "left") ?? "right"}
          interval={Number(v.interval ?? 2500)}
          speed={Number(v.speed ?? 1)}
          className="text-[clamp(1.9rem,6vw,3.4rem)] font-semibold tracking-tight"
        />
      );
    case "text-reveal":
      return (
        <TextReveal
          text={text || "Good words stay with you long after the scroll moves on"}
          scroller
        />
      );
    case "text-morph":
      return (
        <TextMorph
          words={list(v.words, ["IMAGINE", "REFINE", "RELEASE"])}
          interval={Number(v.interval ?? 2600)}
          morphDuration={Number(v.morphDuration ?? 680)}
          className="text-[clamp(2.4rem,9vw,5rem)] font-bold tracking-tight"
        />
      );
    case "signature":
      return (
        <Signature
          text={text || "swash"}
          fontSize={Number(v.fontSize ?? 72)}
          duration={Number(v.duration ?? 1.5)}
          className="max-w-md"
        />
      );
    case "annotated-text":
      return (
        <AnnotatedText
          variant={(v.variant as "wavy") ?? "wavy"}
          className="text-[clamp(1.6rem,5vw,2.6rem)] font-semibold tracking-tight"
        >
          {text || "Marked by hand"} <LensIcon />
        </AnnotatedText>
      );
    case "echo-text":
      return (
        <EchoText
          text={text || "Motion Echo"}
          echoes={Number(v.echoes ?? 12)}
          offset={Number(v.offset ?? 36)}
          direction={(v.direction as "right" | "left" | "up" | "down" | "diagonal") ?? "right"}
          fade={Number(v.fade ?? 0.72)}
          blur={Number(v.blur ?? 3)}
          mode={(v.mode as "entrance" | "pointer" | "both") ?? "both"}
          trail={(v.trail as "pointer" | "auto" | "scroll") ?? "pointer"}
          clickBurst={Boolean(v.clickBurst ?? true)}
          fontSize="clamp(1.8rem, 5.5vw, 3.4rem)"
        />
      );
    case "fold-text":
      return (
        <FoldText
          text={text || "Design unfolds"}
          splitBy={(v.splitBy as "char" | "word" | "line") ?? "char"}
          hinge={(v.hinge as "top" | "bottom" | "left" | "right") ?? "top"}
          foldStyle={(v.foldStyle as "paper" | "blinds" | "flip") ?? "paper"}
          duration={Number(v.duration ?? 0.65)}
          stagger={Number(v.stagger ?? 0.045)}
          foldAngle={Number(v.foldAngle ?? 92)}
          trigger={(v.trigger as "mount" | "scroll" | "hover" | "loop") ?? "mount"}
          hoverRefold={Boolean(v.hoverRefold ?? false)}
          fontSize={64}
        />
      );
    case "stroke-text":
      return (
        <StrokeText
          text={text || "Draw Attention"}
          fillMode={(v.fillMode as "wipe" | "fade" | "none") ?? "wipe"}
          wipeFrom={(v.wipeFrom as "left" | "right" | "top" | "bottom") ?? "left"}
          strokeStyle={(v.strokeStyle as "solid" | "dashed" | "dotted") ?? "solid"}
          drawDuration={Number(v.drawDuration ?? 1.6)}
          stagger={Number(v.stagger ?? 0.05)}
          trigger={(v.trigger as "mount" | "scroll" | "hover" | "loop") ?? "mount"}
          marching={Boolean(v.marching ?? false)}
          shadow={Boolean(v.shadow ?? false)}
          fontSize={84}
        />
      );
    case "warp-text":
      return (
        <WarpText
          text={text || "Bend the moment"}
          warpStrength={Number(v.warpStrength ?? 0.08)}
          warpScale={Number(v.warpScale ?? 1.7)}
          speed={Number(v.speed ?? 0.55)}
          pointerStrength={Number(v.pointerStrength ?? 0.38)}
          chromatic={Number(v.chromatic ?? 0)}
          lens={(v.lens as "bulge" | "pinch" | "swirl") ?? "bulge"}
          ripple={Boolean(v.ripple ?? true)}
          clickRipple={Boolean(v.clickRipple ?? true)}
          intro={Boolean(v.intro ?? true)}
          className="h-40 w-full"
          fontSize="clamp(2rem, 7vw, 4.2rem)"
        />
      );
    case "particle-text":
      return (
        <ParticleText
          text={text || "Particle Text"}
          density={Number(v.density ?? 4)}
          particleSize={Number(v.particleSize ?? 2)}
          shape={(v.shape as "circle" | "square" | "line") ?? "circle"}
          intro={(v.intro as "gather" | "scatter" | "scan" | "none") ?? "gather"}
          highlightMode={(v.highlightMode as "motion" | "tone") ?? "motion"}
          pointerRepel={Number(v.pointerRepel ?? 40)}
          clickBurst={Boolean(v.clickBurst ?? true)}
          glow={Boolean(v.glow ?? true)}
          className="h-40 w-full"
          fontSize="clamp(2rem, 7vw, 4rem)"
        />
      );
    case "tech-text":
      return (
        <TechText
          text={text || "Tech Text"}
          reach={Number(v.reach ?? 200)}
          softness={Number(v.softness ?? 0.7)}
          dashLength={Number(v.dashLength ?? 4)}
          dashGap={Number(v.dashGap ?? 2)}
          lineStyle={(v.lineStyle as "solid" | "dashed" | "dotted") ?? "dashed"}
          strokeWidth={Number(v.strokeWidth ?? 1.5)}
          draggable={Boolean(v.draggable ?? true)}
          labels={Boolean(v.labels ?? true)}
          guides={Boolean(v.guides ?? false)}
          sweep={Boolean(v.sweep ?? true)}
          intro={(v.intro as "none" | "fade" | "draw" | "stagger") ?? "none"}
          className="h-40 w-full"
          fontSize={120}
        />
      );
    case "stagger-from-edges":
      return (
        <StaggerFromEdges
          text={text || "Made in the middle"}
          from={(v.from as "edges" | "center" | "left" | "right" | "top" | "bottom") ?? "edges"}
          stagger={Number(v.stagger ?? 22)}
          delay={Number(v.delay ?? 0)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "stagger-from-center":
      return (
        <StaggerFromCenter
          text={text || "Start in the middle"}
          from={(v.from as "center" | "edges" | "left" | "right" | "top" | "bottom") ?? "center"}
          stagger={Number(v.stagger ?? 22)}
          delay={Number(v.delay ?? 0)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "shared-axis-z":
      return (
        <SharedAxisZ
          phrases={list(v.phrases, ["Make it simple", "Make it useful", "Make it yours"])}
          motion={(v.motion as "in" | "out") ?? "in"}
          interval={Number(v.interval ?? 2500)}
          className="text-[clamp(1.6rem,5vw,2.8rem)] font-semibold tracking-tight"
        />
      );
    case "line-by-line-slide":
      return (
        <LineByLineSlide
          lines={(text || "Big words / in a few lines").split("/").map((line) => line.trim())}
          from={(v.from as "left" | "right" | "top" | "bottom") ?? "left"}
          stagger={Number(v.stagger ?? 120)}
          delay={Number(v.delay ?? 0)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5vw,2.8rem)] font-semibold leading-[1.2] tracking-tight"
        />
      );
    case "depth-parallax-words":
      return (
        <DepthParallaxWords
          text={text || "Words with depth and calm"}
          from={(v.from as "bottom" | "top" | "left" | "right") ?? "bottom"}
          stagger={Number(v.stagger ?? 70)}
          depth={Number(v.depth ?? 0.92)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "per-word-crossfade":
      return (
        <PerWordCrossfade
          text={text || "Every word arrives with calm"}
          from={(v.from as "bottom" | "top" | "left" | "right" | "none") ?? "bottom"}
          stagger={Number(v.stagger ?? 70)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "shimmer-sweep":
      return (
        <ShimmerSweep
          text={text || "A calm sweep across the line"}
          from={(v.from as "left" | "right" | "top" | "bottom") ?? "left"}
          blur={Number(v.blur ?? 8)}
          delay={Number(v.delay ?? 0)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "ransom-note":
      return (
        <RansomNote
          text={text || "Cut it out"}
          animate={(v.animate as "assemble" | "jitter" | "none") ?? "assemble"}
          intensity={Number(v.intensity ?? 0.6)}
          rotation={Number(v.rotation ?? 8)}
          seed={Number(v.seed ?? 1)}
          className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold"
        />
      );
    case "kinetic-text":
      return (
        <KineticText
          text={text || "Kinetic Text"}
          direction={(v.direction as "both" | "left" | "right") ?? "both"}
          weight={Number(v.weight ?? 300)}
          className="justify-center text-[clamp(1.8rem,6vw,3.2rem)] leading-tight tracking-tight"
        />
      );
    case "text-3d-flip":
      return (
        <Text3DFlip
          text={text || "Flip the letters"}
          direction={(v.direction as "right" | "left" | "top" | "bottom") ?? "right"}
          stagger={Number(v.stagger ?? 50)}
          className="justify-center text-[clamp(1.5rem,5.5vw,2.8rem)] font-semibold tracking-tight"
        />
      );
    case "morphing-text":
      return (
        <MorphingText
          texts={list(v.texts, ["Design", "Motion", "Magic"])}
          from={(v.from as "none" | "left" | "right" | "top" | "bottom") ?? "none"}
          speed={Number(v.speed ?? 1)}
          style={{ fontSize: "clamp(1.7rem,5.5vw,3rem)" }}
        />
      );
    case "line-shadow-text":
      return (
        <div className="text-center">
          <LineShadowText
            shadowColor={String(v.shadowColor ?? "#ff5c38")}
            direction={(v.direction as "up" | "down" | "left" | "right") ?? "up"}
            className="text-[clamp(1.9rem,7vw,3.6rem)] font-semibold italic"
          >
            {text || "Ship Fast"}
          </LineShadowText>
        </div>
      );
    case "comic-text":
      return (
        <ComicText
          text={text || "Boom!"}
          from={(v.from as "center" | "left" | "right" | "top" | "bottom") ?? "center"}
          fontSize={Number(v.fontSize ?? 4)}
          loop={Boolean(v.loop ?? true)}
        />
      );
    case "top-down-letters":
      return (
        <TopDownLetters
          text={text || "Top down letters"}
          from={(v.from as "top" | "bottom" | "left" | "right") ?? "top"}
          stagger={Number(v.stagger ?? 88)}
          delay={Number(v.delay ?? 0)}
          loop={Boolean(v.loop ?? true)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold tracking-tight"
        />
      );
    case "text-repel":
      return (
        <TextRepel
          text={text || "Move your cursor here"}
          mode={(v.mode as "repel" | "attract") ?? "repel"}
          direction={(v.direction as "all" | "left" | "right" | "top" | "bottom") ?? "all"}
          radius={Number(v.radius ?? 120)}
          strength={Number(v.strength ?? 45)}
          stiffness={Number(v.stiffness ?? 180)}
          damping={Number(v.damping ?? 14)}
          className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold tracking-tight"
        />
      );
    case "letter-cascade":
      return (
        <LetterCascade
          text={text || "Hover Me"}
          direction={(v.direction as "up" | "down" | "left" | "right") ?? "up"}
          staggerFrom={(v.staggerFrom as "first" | "last" | "center") ?? "first"}
          stagger={Number(v.stagger ?? 40)}
          stiffness={Number(v.stiffness ?? 220)}
          damping={Number(v.damping ?? 16)}
          className="text-[clamp(1.6rem,5.5vw,2.8rem)] font-semibold tracking-tight"
        />
      );
    case "pixel-reveal-text":
      return (
        <ScrollBox tall>
          <PixelRevealText
            text={text || "Every detail, perfected."}
            fontSize={Number(v.fontSize ?? 44)}
            pixelSize={Number(v.pixelSize ?? 4)}
            noiseStrength={Number(v.noiseStrength ?? 0.35)}
            edgeColor={String(v.edgeColor ?? "#ffe9a8")}
          />
        </ScrollBox>
      );
    case "scroll-manifesto":
      return (
        <ScrollBox tall>
          <ScrollManifesto
            text={text || "Ship the product only you can build."}
            highlight={[String(v.highlight ?? "only you")]}
            scrollLength={Number(v.scrollLength ?? 2.5)}
          />
        </ScrollBox>
      );
    case "scroll-text-reveal":
      return (
        <ScrollBox tall>
          <ScrollTextReveal
            text={text || "Progressive reveal, driven by scroll progress."}
            splitBy={(v.splitBy as "character" | "word") ?? "character"}
            revealRatio={Number(v.revealRatio ?? 0.85)}
            inactiveOpacity={Number(v.inactiveOpacity ?? 0.18)}
            className="text-xl font-medium tracking-tight"
          />
        </ScrollBox>
      );
    case "gooey-text-reveal":
      return (
        <GooeyTextReveal
          text={text || "Great design is how every detail feels alive."}
          mode={(v.mode as "immediate" | "scroll") ?? "immediate"}
          from={(v.from as "none" | "top" | "bottom" | "left" | "right") ?? "none"}
          blurAmount={Number(v.blurAmount ?? 0.35)}
          stagger={Number(v.stagger ?? 0.1)}
          className="max-w-md text-xl font-medium tracking-tight"
        />
      );
    case "flip-text":
      return (
        <FlipText
          text={text || "Flip text"}
          direction={(v.direction as "down" | "up" | "left" | "right") ?? "down"}
          duration={Number(v.duration ?? 2.2)}
          loop={Boolean(v.loop ?? true)}
          together={Boolean(v.together ?? false)}
          className="text-[clamp(1.7rem,5.5vw,2.9rem)] font-semibold"
        />
      );
    case "words-preloader":
      return (
        <div className="w-full">
          <WordsPreloader
            words={list(v.words, ["Hello", "bonjour", "Ciao", "Olà", "Hallå"])}
            duration={Number(v.duration ?? 2000)}
            className="h-[280px]"
          >
            <span className="text-lg font-semibold tracking-tight">Your landing page</span>
          </WordsPreloader>
        </div>
      );
    default:
      return null;
  }
}
