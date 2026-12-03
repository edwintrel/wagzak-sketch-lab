export type Locale = "es" | "en" | "ko";
export type SketchLevel = 1 | 2 | 3;
export type PaperSize = "letter" | "a4";

export type AchromaticColorKey =
  | "carbon_black"
  | "cloud_white"
  | "stone_gray";

export type ChromaticColorKey =
  | "crimson_red"
  | "coral_red"
  | "tangerine_orange"
  | "golden_amber"
  | "sun_yellow"
  | "lime_green"
  | "forest_green"
  | "mint_green"
  | "turquoise_blue"
  | "sky_blue"
  | "cobalt_blue"
  | "grape_violet"
  | "magenta_pink"
  | "pastel_pink"
  | "earth_brown";

export type ColorKey = AchromaticColorKey | ChromaticColorKey;

export type PigmentKey = "cyan" | "magenta" | "yellow" | "white" | "black";

export interface LevelTranslation {
  badge: string;
  name: string;
  mascotName: string;
  description: string;
  steamTitle: string;
  steamChallenge: string;
}

export interface TranslationDict {
  localeCode: string;
  speechLang: string;
  languageLabel: string;
  languages: Record<Locale, string>;
  app: {
    title: string;
    subtitle: string;
    tagline: string;
    demoBanner: string;
  };
  nav: {
    capture: string;
    level: string;
    studio: string;
    print: string;
  };
  capture: {
    title: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    samplesTitle: string;
    selectedImageLabel: string;
    cameraModalTitle: string;
  };
  actions: {
    uploadPhoto: string;
    takePhoto: string;
    captureFrame: string;
    cancelCamera: string;
    useSample: string;
    sampleDog: string;
    sampleApple: string;
    sampleBoat: string;
    generateSketch: string;
    generating: string;
    printSheet: string;
    voiceOn: string;
    voiceOff: string;
    openInspector: string;
    closeInspector: string;
    resetView: string;
    continueToLevel: string;
    continueToStudio: string;
  };
  levels: Record<SketchLevel, LevelTranslation>;
  canvas: {
    sketchTitle: string;
    sourcePreviewTitle: string;
    loupeHint: string;
    emptyStateTitle: string;
    emptyStateHint: string;
    engineAi: string;
    engineXdog: string;
    engineSample: string;
    cachedBadge: string;
  };
  colorPanel: {
    title: string;
    detectedColor: string;
    deltaELabel: string;
    rgbLabel: string;
    hexLabel: string;
    level1Hint: string;
    level2Title: string;
    level2Shadow: string;
    level2Midtone: string;
    level2Highlight: string;
    level3Title: string;
    level3Subtitle: string;
    hoverPrompt: string;
  };
  colors: Record<ColorKey, string>;
  pigments: Record<PigmentKey, string>;
  print: {
    paperSizeLabel: string;
    paperLetter: string;
    paperA4: string;
    sheetHeader: string;
    brandDemoBy: string;
    artistLabel: string;
    dateLabel: string;
    levelLabel: string;
    paletteTitle: string;
    paletteEmpty: string;
    steamBoxTitle: string;
    footerNote: string;
  };
  errors: {
    invalidFileType: string;
    fileTooLarge: string;
    processingFailed: string;
    rateLimited: string;
  };
}

export const translations: Record<Locale, TranslationDict> = {
  es: {
    localeCode: "es",
    speechLang: "es-MX",
    languageLabel: "Idioma",
    languages: {
      es: "Español",
      en: "English",
      ko: "한국어",
    },
    app: {
      title: "WAGZAK Sketch-Lab",
      subtitle: "Laboratorio STEAM de Dibujo y Color",
      tagline: "Tecnología divertida y sabrosa para explorar trazos y pigmentos",
      demoBanner: "CONCEPT DEMO · Prototipo interactivo STEAM (Registro 1:1 + CIE Lab + Impresión 1 hoja)",
    },
    nav: {
      capture: "1. Captura",
      level: "2. Nivel",
      studio: "3. Estudio",
      print: "4. Imprimir",
    },
    capture: {
      title: "Elige una foto o muestra",
      dropzoneTitle: "Arrastra y suelta una imagen aquí",
      dropzoneHint: "o usa tu cámara / galería (JPEG, PNG, WEBP · máx. 2 MB)",
      samplesTitle: "Muestras rápidas",
      selectedImageLabel: "Imagen cargada",
      cameraModalTitle: "Cámara en Vivo",
    },
    actions: {
      uploadPhoto: "Subir Foto / Galería",
      takePhoto: "Tomar Foto",
      captureFrame: "Capturar Foto",
      cancelCamera: "Cancelar",
      useSample: "Probar muestra",
      sampleDog: "Perrito (dog)",
      sampleApple: "Manzana (apple)",
      sampleBoat: "Barquito (boat)",
      generateSketch: "Generar bosquejo",
      generating: "Procesando trazos...",
      printSheet: "Imprimir hoja (1 pág.)",
      voiceOn: "Voz activa",
      voiceOff: "Voz silenciada",
      openInspector: "Ver color y guía",
      closeInspector: "Cerrar guía",
      resetView: "Reiniciar vista",
      continueToLevel: "Elegir nivel",
      continueToStudio: "Ir al estudio",
    },
    levels: {
      1: {
        badge: "Nivel 1",
        name: "Explorador",
        mascotName: "Pipo",
        description: "Contornos gruesos y zonas amplias cerradas para colorear.",
        steamTitle: "Reto STEAM · Explorador",
        steamChallenge:
          "Usa la Lupa Mágica para escuchar el nombre de 3 colores distintos en tu dibujo y píntalos sin salirte de la línea.",
      },
      2: {
        badge: "Nivel 2",
        name: "Aprendiz",
        mascotName: "Koko",
        description: "Pliegues anatómicos y separación clara de luces y sombras.",
        steamTitle: "Reto STEAM · Aprendiz",
        steamChallenge:
          "Observa la paleta de 3 tonos (Sombra, Medio y Luz) y aplica primero los tonos oscuros antes de iluminar.",
      },
      3: {
        badge: "Nivel 3",
        name: "Taller",
        mascotName: "Miro",
        description: "Detalle fino artístico, textura lineal y mezcla de pigmentos.",
        steamTitle: "Reto STEAM · Taller",
        steamChallenge:
          "Reproduce el color objetivo mezclando pigmentos primarios según los porcentajes de la barra dinámica.",
      },
    },
    canvas: {
      sketchTitle: "Lienzo de Bosquejo 1:1",
      sourcePreviewTitle: "Referencia Alineada",
      loupeHint: "Toca o arrastra sobre el dibujo para usar la Lupa Mágica",
      emptyStateTitle: "Carga una foto o usa la muestra",
      emptyStateHint: "Normalizamos tu imagen a 1024×1024 px con registro espacial 1:1",
      engineAi: "Motor IA Gemini",
      engineXdog: "Motor Local XDoG",
      engineSample: "Muestra Calibrada",
      cachedBadge: "En caché",
    },
    colorPanel: {
      title: "Inspector de Color CIE Lab",
      detectedColor: "Color detectado",
      deltaELabel: "Distancia ΔE76",
      rgbLabel: "RGB",
      hexLabel: "HEX",
      level1Hint: "Al soltar el dedo o cursor en Nivel 1, Pipo pronuncia el color.",
      level2Title: "Trío de Valor Tonal",
      level2Shadow: "Sombra",
      level2Midtone: "Tono Medio",
      level2Highlight: "Luz",
      level3Title: "Receta de Pigmentos (CMYK+B)",
      level3Subtitle: "Proporción estimada para mezcla física",
      hoverPrompt: "Mueve la lupa sobre el bosquejo para analizar un punto 5×5.",
    },
    colors: {
      carbon_black: "Negro Carbón",
      cloud_white: "Blanco Nube",
      stone_gray: "Gris Piedra",
      crimson_red: "Rojo Carmesí",
      coral_red: "Rojo Coral",
      tangerine_orange: "Naranja Mandarina",
      golden_amber: "Ámbar Dorado",
      sun_yellow: "Amarillo Sol",
      lime_green: "Verde Lima",
      forest_green: "Verde Bosque",
      mint_green: "Verde Menta",
      turquoise_blue: "Azul Turquesa",
      sky_blue: "Azul Cielo",
      cobalt_blue: "Azul Cobalto",
      grape_violet: "Violeta Uva",
      magenta_pink: "Rosa Magenta",
      pastel_pink: "Rosa Pastel",
      earth_brown: "Café Tierra",
    },
    pigments: {
      cyan: "Azul Cian",
      magenta: "Rojo Magenta",
      yellow: "Amarillo Primario",
      white: "Blanco Titanio",
      black: "Negro Carbón",
    },
    print: {
      paperSizeLabel: "Formato de hoja",
      paperLetter: "Carta (Letter)",
      paperA4: "A4",
      sheetHeader: "WAGZAK Sketch-Lab · Hoja de Práctica STEAM",
      brandDemoBy: "Concept Demo by Edwin Trejo",
      artistLabel: "Nombre:",
      dateLabel: "Fecha:",
      levelLabel: "Nivel:",
      paletteTitle: "Paleta de Referencia Muestreada",
      paletteEmpty: "Explora el dibujo con la Lupa Mágica para agregar colores.",
      steamBoxTitle: "Desafío STEAM",
      footerNote: "Calibrado 1:1 · Impresión exacta a 1 página",
    },
    errors: {
      invalidFileType: "Formato no válido. Usa una imagen JPEG, PNG o WEBP.",
      fileTooLarge: "La imagen supera el límite máximo permitido de 2 MB.",
      processingFailed: "No se pudo procesar el bosquejo. Activando respaldo local XDoG.",
      rateLimited: "Límite de generación alcanzado temporalmente. Usando motor local XDoG.",
    },
  },
  en: {
    localeCode: "en",
    speechLang: "en-US",
    languageLabel: "Language",
    languages: {
      es: "Español",
      en: "English",
      ko: "한국어",
    },
    app: {
      title: "WAGZAK Sketch-Lab",
      subtitle: "STEAM Drawing & Color Lab",
      tagline: "Playful, tactile tech to explore linework and pigments",
      demoBanner: "CONCEPT DEMO · Interactive STEAM Prototype (1:1 Alignment + CIE Lab + 1-Page Print)",
    },
    nav: {
      capture: "1. Capture",
      level: "2. Level",
      studio: "3. Studio",
      print: "4. Print",
    },
    capture: {
      title: "Choose a photo or sample",
      dropzoneTitle: "Drag & drop an image here",
      dropzoneHint: "or use your camera / gallery (JPEG, PNG, WEBP · max 2 MB)",
      samplesTitle: "Quick samples",
      selectedImageLabel: "Loaded image",
      cameraModalTitle: "Live Camera",
    },
    actions: {
      uploadPhoto: "Upload Photo / Gallery",
      takePhoto: "Take Photo",
      captureFrame: "Capture Photo",
      cancelCamera: "Cancel",
      useSample: "Try sample",
      sampleDog: "Puppy (dog)",
      sampleApple: "Apple (apple)",
      sampleBoat: "Boat (boat)",
      generateSketch: "Generate sketch",
      generating: "Processing strokes...",
      printSheet: "Print sheet (1 page)",
      voiceOn: "Voice on",
      voiceOff: "Voice muted",
      openInspector: "Color & guide",
      closeInspector: "Close guide",
      resetView: "Reset view",
      continueToLevel: "Choose level",
      continueToStudio: "Open studio",
    },
    levels: {
      1: {
        badge: "Level 1",
        name: "Explorer",
        mascotName: "Pipo",
        description: "Bold outlines and wide closed regions for easy coloring.",
        steamTitle: "STEAM Challenge · Explorer",
        steamChallenge:
          "Use the Magic Loupe to hear 3 different color names in your drawing and color inside the lines.",
      },
      2: {
        badge: "Level 2",
        name: "Apprentice",
        mascotName: "Koko",
        description: "Anatomical folds and clear separation of light and shadow.",
        steamTitle: "STEAM Challenge · Apprentice",
        steamChallenge:
          "Study the 3-tone value ramp (Shadow, Midtone, Highlight) and lay down darker values before highlights.",
      },
      3: {
        badge: "Level 3",
        name: "Studio",
        mascotName: "Miro",
        description: "Fine artistic detail, linear texture, and pigment mixing.",
        steamTitle: "STEAM Challenge · Studio",
        steamChallenge:
          "Recreate the target color by mixing primary pigments using the dynamic percentage bars.",
      },
    },
    canvas: {
      sketchTitle: "1:1 Sketch Canvas",
      sourcePreviewTitle: "Aligned Reference",
      loupeHint: "Touch or drag over the sketch to use the Magic Loupe",
      emptyStateTitle: "Upload a photo or try the sample",
      emptyStateHint: "We normalize your image to 1024×1024 px with 1:1 spatial alignment",
      engineAi: "Gemini AI Engine",
      engineXdog: "Local XDoG Engine",
      engineSample: "Calibrated Sample",
      cachedBadge: "Cached",
    },
    colorPanel: {
      title: "CIE Lab Color Inspector",
      detectedColor: "Detected color",
      deltaELabel: "ΔE76 distance",
      rgbLabel: "RGB",
      hexLabel: "HEX",
      level1Hint: "On pointer release in Level 1, Pipo speaks the color name aloud.",
      level2Title: "3-Tone Value Ramp",
      level2Shadow: "Shadow",
      level2Midtone: "Midtone",
      level2Highlight: "Highlight",
      level3Title: "Pigment Recipe (CMYK+W)",
      level3Subtitle: "Estimated ratio for physical mixing",
      hoverPrompt: "Move the loupe over the sketch to sample a 5×5 neighborhood.",
    },
    colors: {
      carbon_black: "Carbon Black",
      cloud_white: "Cloud White",
      stone_gray: "Stone Gray",
      crimson_red: "Crimson Red",
      coral_red: "Coral Red",
      tangerine_orange: "Tangerine Orange",
      golden_amber: "Golden Amber",
      sun_yellow: "Sun Yellow",
      lime_green: "Lime Green",
      forest_green: "Forest Green",
      mint_green: "Mint Green",
      turquoise_blue: "Turquoise Blue",
      sky_blue: "Sky Blue",
      cobalt_blue: "Cobalt Blue",
      grape_violet: "Grape Violet",
      magenta_pink: "Magenta Pink",
      pastel_pink: "Pastel Pink",
      earth_brown: "Earth Brown",
    },
    pigments: {
      cyan: "Cyan Blue",
      magenta: "Magenta Red",
      yellow: "Primary Yellow",
      white: "Titanium White",
      black: "Carbon Black",
    },
    print: {
      paperSizeLabel: "Paper size",
      paperLetter: "Letter",
      paperA4: "A4",
      sheetHeader: "WAGZAK Sketch-Lab · STEAM Practice Sheet",
      brandDemoBy: "Concept Demo by Edwin Trejo",
      artistLabel: "Name:",
      dateLabel: "Date:",
      levelLabel: "Level:",
      paletteTitle: "Sampled Reference Palette",
      paletteEmpty: "Explore the sketch with the Magic Loupe to collect colors.",
      steamBoxTitle: "STEAM Challenge",
      footerNote: "1:1 Calibrated · Exact single-page print",
    },
    errors: {
      invalidFileType: "Invalid format. Please use a JPEG, PNG, or WEBP image.",
      fileTooLarge: "Image exceeds the maximum allowed size of 2 MB.",
      processingFailed: "Could not process sketch remotely. Activating local XDoG fallback.",
      rateLimited: "Generation quota reached temporarily. Using local XDoG engine.",
    },
  },
  ko: {
    localeCode: "ko",
    speechLang: "ko-KR",
    languageLabel: "언어",
    languages: {
      es: "Español",
      en: "English",
      ko: "한국어",
    },
    app: {
      title: "WAGZAK 스케치 랩",
      subtitle: "STEAM 드로잉 및 색채 연구소",
      tagline: "선과 안료를 탐구하는 즐겁고 생생한 크리에이티브 기술",
      demoBanner: "CONCEPT DEMO · 인터랙티브 STEAM 프로토타입 (1:1 정합 + CIE Lab + 1장 인쇄)",
    },
    nav: {
      capture: "1. 캡처",
      level: "2. 레벨",
      studio: "3. 스튜디오",
      print: "4. 인쇄",
    },
    capture: {
      title: "사진 또는 샘플 선택",
      dropzoneTitle: "여기에 이미지를 끌어다 놓으세요",
      dropzoneHint: "또는 카메라 / 갤러리 사용 (JPEG, PNG, WEBP · 최대 2 MB)",
      samplesTitle: "빠른 샘플",
      selectedImageLabel: "불러온 이미지",
      cameraModalTitle: "실시간 카메라",
    },
    actions: {
      uploadPhoto: "사진 업로드 / 갤러리",
      takePhoto: "사진 찍기",
      captureFrame: "사진 촬영",
      cancelCamera: "취소",
      useSample: "샘플 체험",
      sampleDog: "강아지 (dog)",
      sampleApple: "사과 (apple)",
      sampleBoat: "배 (boat)",
      generateSketch: "스케치 생성",
      generating: "선화 처리 중...",
      printSheet: "활동지 인쇄 (1장)",
      voiceOn: "음성 켜짐",
      voiceOff: "음성 꺼짐",
      openInspector: "색상 및 가이드",
      closeInspector: "가이드 닫기",
      resetView: "화면 초기화",
      continueToLevel: "레벨 선택",
      continueToStudio: "스튜디오 열기",
    },
    levels: {
      1: {
        badge: "레벨 1",
        name: "탐험가",
        mascotName: "피포 (Pipo)",
        description: "색칠하기 쉬운 굵은 외곽선과 넓은 닫힌 영역.",
        steamTitle: "STEAM 챌린지 · 탐험가",
        steamChallenge:
          "매직 돋보기로 그림 속 서로 다른 3가지 색의 이름을 들어보고 선 밖으로 나가지 않게 색칠해 보세요.",
      },
      2: {
        badge: "레벨 2",
        name: "견습생",
        mascotName: "코코 (Koko)",
        description: "해부학적 주름과 명암(빛과 그림자)의 뚜렷한 분리.",
        steamTitle: "STEAM 챌린지 · 견습생",
        steamChallenge:
          "3단계 명도 팔레트(그림자, 중간 톤, 하이라이트)를 관찰하고 어두운 색부터 먼저 칠해 보세요.",
      },
      3: {
        badge: "레벨 3",
        name: "공방",
        mascotName: "미로 (Miro)",
        description: "섬세한 예술적 디테일, 선 질감 및 안료 배합.",
        steamTitle: "STEAM 챌린지 · 공방",
        steamChallenge:
          "동적 비율 막대를 참고하여 기본 안료를 섞어 목표 색상을 직접 만들어 보세요.",
      },
    },
    canvas: {
      sketchTitle: "1:1 스케치 캔버스",
      sourcePreviewTitle: "정렬된 원본 참조",
      loupeHint: "스케치 위를 터치하거나 드래그하여 매직 돋보기를 사용하세요",
      emptyStateTitle: "사진을 올리거나 샘플을 사용해 보세요",
      emptyStateHint: "1:1 공간 정합을 위해 이미지를 1024×1024 px로 정규화합니다",
      engineAi: "Gemini AI 엔진",
      engineXdog: "로컬 XDoG 엔진",
      engineSample: "보정된 샘플",
      cachedBadge: "캐시됨",
    },
    colorPanel: {
      title: "CIE Lab 색상 분석기",
      detectedColor: "감지된 색상",
      deltaELabel: "ΔE76 색차",
      rgbLabel: "RGB",
      hexLabel: "HEX",
      level1Hint: "레벨 1에서 손을 떼면 피포가 색상 이름을 읽어 줍니다.",
      level2Title: "3단계 명도 팔레트",
      level2Shadow: "그림자",
      level2Midtone: "중간 톤",
      level2Highlight: "하이라이트",
      level3Title: "안료 배합 레시피 (CMYK+W)",
      level3Subtitle: "실제 물감 혼합을 위한 추정 비율",
      hoverPrompt: "돋보기를 움직여 5×5 영역의 색상을 분석하세요.",
    },
    colors: {
      carbon_black: "카본 블랙",
      cloud_white: "클라우드 화이트",
      stone_gray: "스톤 그레이",
      crimson_red: "크림슨 레드",
      coral_red: "코랄 레드",
      tangerine_orange: "탠저린 오렌지",
      golden_amber: "골든 앰버",
      sun_yellow: "선 옐로우",
      lime_green: "라임 그린",
      forest_green: "포레스트 그린",
      mint_green: "민트 그린",
      turquoise_blue: "터콰이즈 블루",
      sky_blue: "스카이 블루",
      cobalt_blue: "코발트 블루",
      grape_violet: "그레이프 바이올렛",
      magenta_pink: "마젠타 핑크",
      pastel_pink: "파스텔 핑크",
      earth_brown: "어스 브라운",
    },
    pigments: {
      cyan: "시안 블루",
      magenta: "마젠타 레드",
      yellow: "프라이머리 옐로우",
      white: "티타늄 화이트",
      black: "카본 블랙",
    },
    print: {
      paperSizeLabel: "용지 크기",
      paperLetter: "레터 (Letter)",
      paperA4: "A4",
      sheetHeader: "WAGZAK 스케치 랩 · STEAM 실습 활동지",
      brandDemoBy: "Concept Demo by Edwin Trejo",
      artistLabel: "이름:",
      dateLabel: "날짜:",
      levelLabel: "레벨:",
      paletteTitle: "추출된 참조 색상 팔레트",
      paletteEmpty: "매직 돋보기로 스케치를 탐색하여 색상을 추가하세요.",
      steamBoxTitle: "STEAM 챌린지",
      footerNote: "1:1 보정 · 1페이지 정확한 인쇄",
    },
    errors: {
      invalidFileType: "지원하지 않는 형식입니다. JPEG, PNG 또는 WEBP 이미지를 사용하세요.",
      fileTooLarge: "이미지 크기가 최대 허용 용량(2 MB)을 초과했습니다.",
      processingFailed: "원격 스케치 처리에 실패했습니다. 로컬 XDoG 백업을 실행합니다.",
      rateLimited: "생성 할당량에 도달하여 로컬 XDoG 엔진을 사용합니다.",
    },
  },
};

export function getTranslations(locale: Locale): TranslationDict {
  return translations[locale];
}
