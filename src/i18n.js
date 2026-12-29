/**
 * Archetypal Compass - Bilingual Internationalization Engine (Module 8)
 * Full English (en) and Brazilian Portuguese (pt) dictionaries.
 * Auto-detects device language on first load (e.g. pt-BR -> pt).
 */

const STORAGE_KEY = 'arche_lang';

export function resolveLang() {
  if (typeof window === 'undefined') return 'en';
  
  // 1. URL search param
  const urlParam = new URLSearchParams(window.location.search).get('lang');
  if (urlParam === 'pt' || urlParam === 'en') {
    localStorage.setItem(STORAGE_KEY, urlParam);
    return urlParam;
  }

  // 2. Local storage
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'pt' || stored === 'en') {
    return stored;
  }

  // 3. Device / Browser language
  const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
  return browserLang.startsWith('pt') ? 'pt' : 'en';
}

export let currentLang = resolveLang();

export function setLang(lang) {
  if (lang !== 'pt' && lang !== 'en') return;
  currentLang = lang;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, lang);
  }
}

export function t(key) {
  return UI_STRINGS[currentLang]?.[key] || UI_STRINGS['en']?.[key] || key;
}

export function getAxisTranslation(axisId) {
  return AXIS_TRANSLATIONS[currentLang]?.[axisId] || AXIS_TRANSLATIONS['en']?.[axisId] || {};
}

export function getArchetypeTranslation(archetypeId) {
  const master = ARCHETYPE_TRANSLATIONS[currentLang]?.[archetypeId] || ARCHETYPE_TRANSLATIONS['en']?.[archetypeId];
  if (master) return master;
  const subName = SUB_ARCHETYPE_NAMES[currentLang]?.[archetypeId] || SUB_ARCHETYPE_NAMES['en']?.[archetypeId];
  return subName ? { name: subName } : {};
}

export function getStatementText(statementId, fallbackText) {
  return STATEMENTS[currentLang]?.[statementId] || fallbackText;
}

export const UI_STRINGS = {
  en: {
    appTitle: 'Archetypal Compass',
    appSubtitle: 'Multi-Dimensional Self-Knowledge Engine',
    selectModeTitle: 'Choose Your Assessment Mode',
    selectModeSubtitle: 'Discover your psychological archetype across 6 polar dimensions and 12 radial spokes.',
    quickModeTitle: 'Quick Calibration',
    quickModeBadge: '24 QUESTIONS • ~4 MIN',
    quickModeDesc: 'Essential diagnostic balancing 2 statements per pole across all 6 axes.',
    startQuickBtn: 'Start Quick Assessment',
    completeModeTitle: 'Comprehensive Diagnosis',
    completeModeBadge: '48 QUESTIONS • ~8 MIN',
    completeModeDesc: 'In-depth assessment analyzing all 48 statements with maximum sub-archetype discrimination.',
    startCompleteBtn: 'Start Complete Assessment',
    exploreCodexBtn: 'Explore Archetypal Codex',
    savedProgressTitle: 'Saved Assessment in Progress',
    savedProgressDesc: (ans, tot, mode) => `${ans} of ${tot} questions answered (${mode} mode).`,
    resumeBtn: 'Resume',
    questionCounter: (curr, tot) => `Question ${curr} of ${tot}`,
    keyboardHint: 'Keyboard shortcuts: 1 (Disagree) to 5 (Agree)',
    weightLabel: 'Weight',
    poleLabel: 'POLE',
    likert: [
      { key: '1', label: 'Strongly Disagree' },
      { key: '2', label: 'Disagree' },
      { key: '3', label: 'Neutral' },
      { key: '4', label: 'Agree' },
      { key: '5', label: 'Strongly Agree' }
    ],
    diagnosisComplete: 'DIAGNOSIS COMPLETE',
    shareToastCopied: '✓ Permanent result link copied to clipboard!',
    generatingCardToast: '✨ Generating high-res social story card...',
    cardDownloadedToast: '✓ Story card downloaded successfully!',
    primaryMatchBadge: 'PRIMARY MASTER MATCH',
    compatibilitySuffix: 'COMPATIBILITY',
    dominantAspectTitle: 'Dominant Aspect (Sub-Archetype)',
    cardinalAstrolabeTitle: 'Cardinal Astrolabe Position',
    cardinalAstrolabeSubtitle: 'Radial coordinate on the 12-spoke wheel',
    exploreCodexLink: 'Explore Codex',
    dualPoleSectionTitle: 'Dual-Pole Axis Vectors',
    dualPoleSectionSubtitle: '6 Dimensional Spectrums',
    midpoint50: '50% MIDPOINT',
    innerTensionTitle: 'Psychological Tension / Paradox Detected',
    innerTensionBadge: 'NON-CONFORMING FACET',
    shadowTitle: 'Shadow Archetype (Blindspot)',
    shadowDesc: 'Your least compatible archetype. Represents unfamiliar instincts and unintegrated qualities.',
    exploreFullCodexSectionTitle: 'Archetypal Codex & Spectrum Rankings',
    exploreFullCodexDesc: (name) => `Full compatibility across all 12 master classes for ${name}.`,
    downloadCardBtn: 'Download Story Card (PNG 9:16)',
    copyLinkBtn: 'Copy Shareable Result Link',
    retakeBtn: 'Retake Assessment',
    intensityBalanced: 'Balanced',
    intensityLeaning: 'Leaning',
    intensityStrong: 'Strong',
    intensityVeryStrong: 'Very Strong',
    codexTitle: 'Archetypal Codex & Wheel Explorer',
    codexSubtitle: 'Explore all 12 master classes and 48 sub-archetypes along the cardinal plane.',
    backBtn: 'Back',
    subArchetypesHeading: 'Sub-Archetype Spectrum',
    spokeCode: 'Spoke',
    // Detailed Archetype Dossier UI Strings
    archetypeDossierTitle: 'Archetypal Anatomy & Deep Profile',
    archetypeDossierSubtitle: 'Psychological architecture & semantic resonance',
    coreDriveLabel: 'Core Driver & Purpose',
    shadowAspectLabel: 'Shadow Warning & Risk',
    semanticAnchorsLabel: 'Semantic Mental Traces (conrep)',
    semanticAnchorsSubtitle: 'High-frequency conceptual anchors associated in vector space',
    archetypalAxisDrivers: 'Dominant Axis Drivers',
    archetypeMottoLabel: 'Guiding Motto',
    shareCardTip: 'Export social card (9:16) with full visual compass'
  },
  pt: {
    appTitle: 'Bússola Arquetípica',
    appSubtitle: 'Motor Multidimensional de Autoconhecimento',
    selectModeTitle: 'Escolha o Modo de Avaliação',
    selectModeSubtitle: 'Descubra seu arquétipo psicológico através de 6 dimensões polares e 12 raios arquetípicos.',
    quickModeTitle: 'Calibração Rápida',
    quickModeBadge: '24 QUESTÕES • ~4 MIN',
    quickModeDesc: 'Diagnóstico essencial equilibrando 2 afirmações por polo em todos os 6 eixos.',
    startQuickBtn: 'Iniciar Avaliação Rápida',
    completeModeTitle: 'Diagnóstico Completo',
    completeModeBadge: '48 QUESTÕES • ~8 MIN',
    completeModeDesc: 'Mapeamento aprofundado analisando todas as 48 afirmações com máxima precisão.',
    startCompleteBtn: 'Iniciar Avaliação Completa',
    exploreCodexBtn: 'Explorar Códice Arquetípico',
    savedProgressTitle: 'Avaliação em Andamento Salva',
    savedProgressDesc: (ans, tot, mode) => `${ans} de ${tot} questões respondidas (modo ${mode === 'quick' ? 'rápido' : 'completo'}).`,
    resumeBtn: 'Continuar',
    questionCounter: (curr, tot) => `Questão ${curr} de ${tot}`,
    keyboardHint: 'Atalhos no teclado: 1 (Discordo Totalmente) a 5 (Concordo Totalmente)',
    weightLabel: 'Peso',
    poleLabel: 'POLO',
    likert: [
      { key: '1', label: 'Discordo Totalmente' },
      { key: '2', label: 'Discordo' },
      { key: '3', label: 'Neutro' },
      { key: '4', label: 'Concordo' },
      { key: '5', label: 'Concordo Totalmente' }
    ],
    diagnosisComplete: 'DIAGNÓSTICO CONCLUÍDO',
    shareToastCopied: '✓ Link permanente copiado para a área de transferência!',
    generatingCardToast: '✨ Gerando cartão social em alta resolução...',
    cardDownloadedToast: '✓ Cartão Story baixado com sucesso!',
    primaryMatchBadge: 'ARQUÉTIPO MESTRE PRINCIPAL',
    compatibilitySuffix: 'COMPATIBILIDADE',
    dominantAspectTitle: 'Aspecto Dominante (Subarquétipo)',
    cardinalAstrolabeTitle: 'Posição no Astrolábio Cardinal',
    cardinalAstrolabeSubtitle: 'Coordenada radial na roda de 12 raios',
    exploreCodexLink: 'Explorar Códice',
    dualPoleSectionTitle: 'Vetores Dimensionais de 6 Eixos',
    dualPoleSectionSubtitle: 'Espectros Polares de Personalidade',
    midpoint50: 'PONTO MÉDIO (50%)',
    innerTensionTitle: 'Tensão Psicológica / Paradoxo Detectado',
    innerTensionBadge: 'FACETA NÃO-CONFORME',
    shadowTitle: 'Arquétipo Sombra (Ponto Cego)',
    shadowDesc: 'Seu arquétipo de menor compatibilidade. Representa qualidades e instintos não integrados.',
    exploreFullCodexSectionTitle: 'Códice Arquetípico & Classificação',
    exploreFullCodexDesc: (name) => `Compatibilidade completa em todas as 12 classes mestras para o perfil ${name}.`,
    downloadCardBtn: 'Baixar Cartão Story (PNG 9:16)',
    copyLinkBtn: 'Copiar Link de Compartilhamento',
    retakeBtn: 'Refazer Avaliação',
    intensityBalanced: 'Equilibrado',
    intensityLeaning: 'Inclinado',
    intensityStrong: 'Forte',
    intensityVeryStrong: 'Muito Forte',
    codexTitle: 'Códice Arquetípico & Roda de Exploração',
    codexSubtitle: 'Explore todas as 12 classes mestras e 48 subarquétipos no plano cardinal.',
    backBtn: 'Voltar',
    subArchetypesHeading: 'Espectro de Subarquétipos',
    spokeCode: 'Raio',
    // Detailed Archetype Dossier UI Strings
    archetypeDossierTitle: 'Anatomia Arquetípica & Perfil Profundo',
    archetypeDossierSubtitle: 'Arquitetura psicológica & ressonância semântica',
    coreDriveLabel: 'Impulso Central & Propósito',
    shadowAspectLabel: 'Advertência da Sombra & Risco',
    semanticAnchorsLabel: 'Vestígios Semânticos Mentais (conrep)',
    semanticAnchorsSubtitle: 'Âncoras conceituais de alta frequência no espaço vetorial',
    archetypalAxisDrivers: 'Vetores Direcionais Primários',
    archetypeMottoLabel: 'Lema Orientador',
    shareCardTip: 'Exporte o cartão social (9:16) com a bússola visual completa'
  }
};

export const AXIS_TRANSLATIONS = {
  en: {
    identity: { label: 'Identity & Belonging', leftPole: 'Singularity', rightPole: 'Collectivity' },
    order: { label: 'Order & Fluidity', leftPole: 'Regularity', rightPole: 'Liberty' },
    action: { label: 'Stance in Action', leftPole: 'Assertive', rightPole: 'Receptive' },
    cognition: { label: 'Mode of Thought', leftPole: 'Empirical', rightPole: 'Intuitive' },
    expression: { label: 'Social Expression', leftPole: 'Magnetic', rightPole: 'Grounded' },
    horizon: { label: 'Temporal Orientation', leftPole: 'Vanguard', rightPole: 'Heritage' }
  },
  pt: {
    identity: { label: 'Identidade & Pertencimento', leftPole: 'Singularidade', rightPole: 'Coletividade' },
    order: { label: 'Ordem & Fluidez', leftPole: 'Regularidade', rightPole: 'Liberdade' },
    action: { label: 'Postura em Ação', leftPole: 'Assertivo', rightPole: 'Receptivo' },
    cognition: { label: 'Modo de Pensamento', leftPole: 'Empírico', rightPole: 'Intuitivo' },
    expression: { label: 'Expressão Social', leftPole: 'Magnético', rightPole: 'Centrado' },
    horizon: { label: 'Orientação Temporal', leftPole: 'Vanguarda', rightPole: 'Tradição' }
  }
};

export const ARCHETYPE_TRANSLATIONS = {
  en: {
    alchemist: {
      name: 'Alchemist',
      quadrant: 'Singularity',
      traits: ['Experimentation', 'Adequacy', 'Transformation'],
      motto: 'Transmuting the raw and unknown into elevated reality.',
      summary: 'The Alchemist operates at the intersection of acute singularity, empirical rigor, and future-facing vanguard exploration. Driven by a thirst to understand the underlying mechanisms of reality, you transmute raw experiences, problems, and materials into coherent new forms.',
      coreDrive: 'To discover the fundamental laws that govern change and pioneer unprecedented transformations through experimentation.',
      shadowAspect: 'Can succumb to intellectual detachment, cold isolation, or hubristic manipulation when treating human systems merely as sterile laboratory experiments.',
      semanticAnchors: ['transformation', 'experiment', 'breakthrough', 'catalyst', 'formula', 'evolution']
    },
    brave: {
      name: 'Brave',
      quadrant: 'Singularity',
      traits: ['Impetus', 'Courage', 'Bravery'],
      motto: 'Charging through friction where others retreat into safety.',
      summary: 'The Brave archetype embodies decisive assertive action, sharp personal singularity, and relentless courage. You confront friction head-on, deriving your identity through triumph over obstacles and willingness to champion causes requiring personal vulnerability and strength.',
      coreDrive: 'To prove personal resolve and integrity through direct confrontation with adversity and uncompromising commitment.',
      shadowAspect: 'Risk of belligerent obstinacy, recklessness, and creating unnecessary conflict simply to have a battle to wage.',
      semanticAnchors: ['courage', 'resolve', 'battle', 'confrontation', 'fortitude', 'triumph']
    },
    artist: {
      name: 'Artist',
      quadrant: 'Singularity',
      traits: ['Imagination', 'Creativity', 'Enchantment'],
      motto: 'Giving visceral aesthetic form to the unsaid and unseen.',
      summary: 'The Artist is guided by profound individual singularity, fluid open order, and intuitive cognition. You view the world as an unfinished canvas, weaving unique personal perceptions into resonant aesthetic artifacts that re-enchant human perception.',
      coreDrive: 'To channel private, unrepeatable inner visions into palpable, captivating manifestations of beauty and truth.',
      shadowAspect: 'Susceptible to crippling self-absorption, creative paralysis, and despairing isolation when the world fails to validate your private vision.',
      semanticAnchors: ['imagination', 'canvas', 'resonance', 'enchantment', 'aesthetic', 'novelty']
    },
    walker: {
      name: 'Walker',
      quadrant: 'Liberty',
      traits: ['Exploration', 'Independence', 'Autonomy'],
      motto: 'Unbound by borders, finding clarity in constant motion.',
      summary: 'The Walker thrives on absolute liberty, autonomy, and open horizons. Unbounded by rigid routines or stagnant consensus, you venture toward uncharted perimeters, learning through firsthand experience and unconditioned inquiry.',
      coreDrive: 'To experience authentic self-determination and perpetual renewal by exploring outer horizons and internal landscapes.',
      shadowAspect: 'Chronic wanderlust, inability to commit to relationships or long-term foundations, fleeing intimacy under the guise of autonomy.',
      semanticAnchors: ['horizon', 'autonomy', 'journey', 'uncharted', 'liberation', 'frontier']
    },
    rebel: {
      name: 'Rebel',
      quadrant: 'Liberty',
      traits: ['Audacity', 'Nonconformity', 'Subversion'],
      motto: 'Dismantling obsolete cages so vitality may breathe again.',
      summary: 'The Rebel is the spearhead of liberty and vanguard disruption. You possess an instinctual allergy to arbitrary constraints, fossilized dogmas, and complacent orthodoxies, fearlessly dismantling broken systems to make way for emergent freedom.',
      coreDrive: 'To overthrow illegitimate authority and shatter stagnant structures that suppress individual and collective vitality.',
      shadowAspect: 'Nihilistic destruction, reflexive defiance for its own sake, and sabotaging constructive cooperation simply because it resembles an institution.',
      semanticAnchors: ['defiance', 'revolution', 'disruption', 'transgression', 'liberty', 'ignition']
    },
    comedian: {
      name: 'Comedian',
      quadrant: 'Liberty',
      traits: ['Spontaneity', 'Humor', 'Playfulness'],
      motto: 'Exposing solemn absurdities through the liberating power of laughter.',
      summary: 'The Comedian navigates existence with radiant magnetic expression, playful liberty, and agile wit. You perceive that solemnity is not wisdom; by disarming pretension with satire and laughter, you illuminate profound truths that rigidity cannot bear.',
      coreDrive: 'To celebrate the living moment and awaken humanity from paralyzing gravity through joyous disruption and play.',
      shadowAspect: 'Using cynicism or manic humor as armor against deep emotional vulnerability, trivializing genuine suffering.',
      semanticAnchors: ['spontaneity', 'laughter', 'satire', 'play', 'levity', 'subversion']
    },
    enthusiast: {
      name: 'Enthusiast',
      quadrant: 'Collectivity',
      traits: ['Dedication', 'Enthusiasm', 'Willingness'],
      motto: 'Igniting collective warmth and infectious celebration of life.',
      summary: 'The Enthusiast radiates magnetic expression and deep collective devotion. Driven by relational passion and social warmth, you unite people in shared purpose, elevating group morale and transforming ordinary gatherings into memorable shared triumphs.',
      coreDrive: 'To cultivate vibrant belonging and energize collective endeavors through heartfelt passion and inclusion.',
      shadowAspect: 'Compulsive people-pleasing, emotional burnout, and superficial optimism that denies legitimate sorrow and conflict.',
      semanticAnchors: ['passion', 'devotion', 'vitality', 'celebration', 'communion', 'spark']
    },
    altruist: {
      name: 'Altruist',
      quadrant: 'Collectivity',
      traits: ['Care', 'Affection', 'Giving'],
      motto: 'Restoring wholeness through quiet empathy and unconditional shelter.',
      summary: 'The Altruist represents the pinnacle of collective care, receptive presence, and empathetic generosity. Attuned to the unspoken vulnerability of others, you provide an enduring sanctuary where healing, dignity, and restorative compassion flourish.',
      coreDrive: 'To alleviate suffering and nurture the vulnerable, creating networks of mutual protection and unconditional benevolence.',
      shadowAspect: 'Self-martyrdom, codependency, and covert resentment born from neglecting one’s own physical and emotional boundaries.',
      semanticAnchors: ['sanctuary', 'empathy', 'nurture', 'generosity', 'healing', 'solace']
    },
    inhabitant: {
      name: 'Inhabitant',
      quadrant: 'Collectivity',
      traits: ['Universality', 'Mimicry', 'Simplicity'],
      motto: 'Anchoring sacred dignity in honest simplicity and shared kinship.',
      summary: 'The Inhabitant champions democratic humility, shared roots, and grounded solidarity. Disdaining elitist pretense, you embody common human decency, reminding the world that enduring strength lies in community kinship, simplicity, and faithful presence.',
      coreDrive: 'To maintain communal bonds, cultivate genuine belonging, and safeguard the quiet dignity of everyday human fellowship.',
      shadowAspect: 'Fear of individuation, suffocating conformism, and distrusting anyone who seeks distinct excellence or departures from custom.',
      semanticAnchors: ['kinship', 'belonging', 'groundedness', 'solidarity', 'humility', 'fellowship']
    },
    idealist: {
      name: 'Idealist',
      quadrant: 'Regularity',
      traits: ['Purity', 'Hope', 'Integrity'],
      motto: 'Holding the compass steady toward eternal virtues and pristine truth.',
      summary: 'The Idealist holds steadfast allegiance to regularity, ethical integrity, and transcendent hope. You believe that reality can and must reflect principled beauty, inspiring others through an unwavering conviction in ethical renewal and honest faith.',
      coreDrive: 'To safeguard sacred ideals and manifest a world of uncompromising purity, fairness, and noble aspirations.',
      shadowAspect: 'Dogmatic moral perfectionism, self-righteous intolerance of human weakness, and devastating disillusionment when reality falls short.',
      semanticAnchors: ['integrity', 'hope', 'purity', 'virtue', 'aspiration', 'faith']
    },
    ruler: {
      name: 'Ruler',
      quadrant: 'Regularity',
      traits: ['Structure', 'Authority', 'Control'],
      motto: 'Erecting sovereign order that turns chaotic potential into enduring civilization.',
      summary: 'The Ruler is the architect of regularity, assertive authority, and heritage stewardship. You build stable systems, clarify hierarchies, and shoulder the weight of command to ensure long-term prosperity, predictability, and structural flourishing.',
      coreDrive: 'To establish enduring order, govern with decisive responsibility, and safeguard communities through sovereign stewardship.',
      shadowAspect: 'Tyrannical micromanagement, paranoia toward dissent, and confusing rigid administrative control with genuine vitality.',
      semanticAnchors: ['order', 'sovereignty', 'stewardship', 'discipline', 'hierarchy', 'command']
    },
    sage: {
      name: 'Sage',
      quadrant: 'Regularity',
      traits: ['Knowledge', 'Learning', 'Transmission'],
      motto: 'Illuminating reality through empirical discernment and timeless understanding.',
      summary: 'The Sage embodies disciplined inquiry, empirical clarity, and philosophical discernment. Driven to pierce illusions, you accumulate, test, and transmit foundational knowledge, serving as a beacon of intellectual lucidity in a noisy world.',
      coreDrive: 'To discover objective truth, cultivate deep discernment, and transmit essential wisdom across generations.',
      shadowAspect: 'Ivory-tower paralysis, cold intellectual arrogance, and treating life as a detached theoretical problem rather than a lived reality.',
      semanticAnchors: ['clarity', 'wisdom', 'discernment', 'truth', 'transmission', 'insight']
    }
  },
  pt: {
    alchemist: {
      name: 'Alquimista',
      quadrant: 'Singularidade',
      traits: ['Experimentação', 'Adequação', 'Transformação'],
      motto: 'Transmutando o bruto e o desconhecido em uma realidade elevada.',
      summary: 'O Alquimista opera no cruzamento entre singularidade aguçada, rigor empírico e vanguarda visionária. Movido pela necessidade de decifrar as engrenagens ocultas da realidade, você transmuta matérias-primas, problemas complexos e vivências em soluções coerentes e inovadoras.',
      coreDrive: 'Descobrir as leis fundamentais que regem as transformações e abrir novos caminhos por meio da experimentação audaciosa.',
      shadowAspect: 'Pode sucumbir ao distanciamento frio ou arrogância intelectual, tratando laços humanos como experimentos frios de laboratório.',
      semanticAnchors: ['transformação', 'experimento', 'catalisador', 'inovação', 'fórmula', 'evolução']
    },
    brave: {
      name: 'Corajoso',
      quadrant: 'Singularidade',
      traits: ['Ímpeto', 'Coragem', 'Bravura'],
      motto: 'Avançando com determinação onde outros recuam para a segurança.',
      summary: 'O Corajoso personifica a ação assertiva e a firmeza inabalável. Diante de fricções ou adversidades, seu instinto não é recuar, mas avançar com bravura, forjando seu caráter através da superação de limites e do enfrentamento leal.',
      coreDrive: 'Provar o valor e a integridade pessoal por meio do confronto direto com desafios que exigem sacrifício e determinação.',
      shadowAspect: 'Risco de teimosia belicosa, impulsividade destrutiva e fabricação de conflitos desnecessários apenas para ter o que combater.',
      semanticAnchors: ['coragem', 'firmeza', 'enfrentamento', 'bravura', 'determinação', 'vitória']
    },
    artist: {
      name: 'Artista',
      quadrant: 'Singularidade',
      traits: ['Imaginação', 'Criatividade', 'Encantamento'],
      motto: 'Concedendo forma palpável e estética ao indizível e ao invisível.',
      summary: 'O Artista é guiado pela singularidade interior, ordem fluida e cognição intuitiva. Para você, o mundo é uma tela em permanente criação; você tece visões privadas em obras e gestos estéticos que reencantam a percepção humana.',
      coreDrive: 'Canalizar vivências interiores profundas em expressões singulares de beleza, autenticidade e sentido.',
      shadowAspect: 'Suscetível ao isolamento melancólico, paralisia criativa e frustração egóica quando o mundo não valida sua sensibilidade.',
      semanticAnchors: ['imaginação', 'criação', 'ressonância', 'encantamento', 'estética', 'originalidade']
    },
    walker: {
      name: 'Caminhante',
      quadrant: 'Liberdade',
      traits: ['Exploração', 'Independência', 'Autonomia'],
      motto: 'Sem fronteiras fixas, encontrando lucidez no movimento contínuo.',
      summary: 'O Caminhante respira a liberdade autêntica, a autonomia de passos e horizontes abertos. Incompatível com rotinas estéreis ou consensos sufocantes, você busca as margens do mapa para aprender pelo contato direto e vivo com a existência.',
      coreDrive: 'Experimentar a genuína autodeterminação e renovação contínua através da exploração de novos horizontes físicos e mentais.',
      shadowAspect: 'Inquietação crônica, dificuldade em aprofundar raízes ou manter compromissos duradouros, confundindo isolamento com liberdade.',
      semanticAnchors: ['horizonte', 'autonomia', 'jornada', 'inexplorado', 'libertação', 'fronteira']
    },
    rebel: {
      name: 'Rebelde',
      quadrant: 'Liberdade',
      traits: ['Ruptura', 'Liberdade', 'Transgressão'],
      motto: 'Derrubando estruturas obsoletas para que a vitalidade volte a fluir.',
      summary: 'O Rebelde é a ponta de lança da liberdade e da ruptura vanguardista. Com aversão visceral a dogmas fossilizados e tiranias silenciosas, você tem a coragem de contestar o estabelecido para libertar energias retidas por convenções arcaicas.',
      coreDrive: 'Derrubar autoritarismos ilegítimos e desmantelar sistemas decadentes que sufocam o dinamismo e o crescimento humano.',
      shadowAspect: 'Rebeldia puramente destrutiva, niilismo e provocação constante sem propósito construtivo ou disposição para reconstruir.',
      semanticAnchors: ['insurgência', 'revolução', 'ruptura', 'transgressão', 'liberdade', 'fagulha']
    },
    comedian: {
      name: 'Comediante',
      quadrant: 'Liberdade',
      traits: ['Espontaneidade', 'Humor', 'Brincadeira'],
      motto: 'Desarmando solenidades absurdas com a força libertadora do riso.',
      summary: 'O Comediante trilha o mundo com expressão magnética, leveza e inteligência cômica. Compreendendo que solenidade não é sabedoria, você desarma pretensões com humor e espontaneidade, revelando verdades que a rigidez não ousa encarar.',
      coreDrive: 'Celebrar a vibração do presente e resgatar o espírito humano do peso paralisante por meio do jogo e do riso franco.',
      shadowAspect: 'Uso de cinismo e piadas constantes como escudo contra dores reais, esquivando-se de intimidade e responsabilidade emocional.',
      semanticAnchors: ['espontaneidade', 'riso', 'sátira', 'leveza', 'brincadeira', 'desconcerto']
    },
    enthusiast: {
      name: 'Entusiasta',
      quadrant: 'Coletividade',
      traits: ['Paixão', 'Conexão', 'Sociabilidade'],
      motto: 'Irradiando calor humano e contagiando o coletivo com a alegria de viver.',
      summary: 'O Entusiasta brilha pela comunicação calorosa e pela dedicação aos laços humanos. Dotado de generosidade relacional, você energiza grupos, fortalece amizades e transforma projetos coletivos em celebrações vibrantes de união.',
      coreDrive: 'Nutrir comunidades vivas, aproximar corações e transformar encontros em fontes inesgotáveis de vitalidade compartilhada.',
      shadowAspect: 'Dependência de validação social, esgotamento por excesso de concessões e otimismo forçado que ignora dores necessárias.',
      semanticAnchors: ['paixão', 'devoção', 'vitalidade', 'celebração', 'comunhão', 'entusiasmo']
    },
    altruist: {
      name: 'Altruísta',
      quadrant: 'Coletividade',
      traits: ['Empatia', 'Acolhimento', 'Serviço'],
      motto: 'Restaurando o equilíbrio através da escuta atenta e do amparo generoso.',
      summary: 'O Altruísta personifica a pureza do acolhimento, a postura receptiva e a solidariedade incondicional. Sensível às fragilidades alheias, você oferece um porto seguro onde outros podem se curar, descansar e reaver sua dignidade.',
      coreDrive: 'Amenizar o sofrimento humano e proteger os mais vulneráveis, tecendo uma rede generosa de auxílio e cuidado sincero.',
      shadowAspect: 'Tendência ao martírio pessoal, relações de codependência e acúmulo silencioso de mágoa ao negligenciar suas próprias necessidades.',
      semanticAnchors: ['refúgio', 'empatia', 'acolhimento', 'generosidade', 'cuidado', 'conforto']
    },
    inhabitant: {
      name: 'Habitante',
      quadrant: 'Coletividade',
      traits: ['Pertencimento', 'Familiaridade', 'Solidariedade'],
      motto: 'Fundando a nobreza humana na simplicidade honesta e na convivência próxima.',
      summary: 'O Habitante representa a força da simplicidade, do bom senso e da solidariedade entre iguais. Sem pretensões elitistas, você valoriza a dignidade do cotidiano, a vizinhança confiável e a cooperação que sustenta as bases da comunidade.',
      coreDrive: 'Preservar o tecido social comunitário, garantir a inclusão de todos e defender os valores fundamentais da convivência humana.',
      shadowAspect: 'Conformismo excessivo, hostilidade à originalidade e medo de se destacar ou questionar tradições consolidadas.',
      semanticAnchors: ['convivência', 'pertencimento', 'simplicidade', 'solidariedade', 'humildade', 'irmandade']
    },
    idealist: {
      name: 'Idealista',
      quadrant: 'Regularidade',
      traits: ['Pureza', 'Esperança', 'Integridade'],
      motto: 'Mantendo o olhar firme em direção a virtudes eternas e à integridade moral.',
      summary: 'O Idealista é sustentado pela busca de coerência, esperança pura e fidelidade a princípios nobres. Você acredita firmemente na redenção ética da sociedade, inspirando outros por sua honestidade translúcida e recusa a pactuar com o cinismo.',
      coreDrive: 'Guardar valores sagrados e inspirar a elevação humana em direção à justiça, verdade e pureza de propósito.',
      shadowAspect: 'Perfeccionismo moralista, desilusão amarga com as imperfeições humanas e rigidez julgadora quando a realidade falha.',
      semanticAnchors: ['integridade', 'esperança', 'pureza', 'virtude', 'propósito', 'fidelidade']
    },
    ruler: {
      name: 'Soberano',
      quadrant: 'Regularidade',
      traits: ['Estrutura', 'Autoridade', 'Controle'],
      motto: 'Edificando ordem firme que converte o caos em prosperidade duradoura.',
      summary: 'O Soberano é o arquiteto da ordem, da liderança assertiva e da estabilidade institucional. Você assume com serenidade o fardo da responsabilidade, criando estruturas bem azeitadas onde recursos, pessoas e metas prosperam com segurança.',
      coreDrive: 'Edificar estruturas perenes, liderar com autoridade competente e garantir a proteção e estabilidade de seu domínio.',
      shadowAspect: 'Autoritarismo centralizador, dificuldade em delegar e medo paranóico de perder o controle diante da imprevisibilidade.',
      semanticAnchors: ['ordem', 'soberania', 'governança', 'disciplina', 'hierarquia', 'estabilidade']
    },
    sage: {
      name: 'Sábio',
      quadrant: 'Regularidade',
      traits: ['Sabedoria', 'Clareza', 'Discernimento'],
      motto: 'Dissipando névoas e ilusões pela força do discernimento e da verdade.',
      summary: 'O Sábio dedica sua jornada ao estudo rigoroso, à análise empírica e à transmissão do saber verdadeiro. Imune a modismos superficiais, você pesquisa os fundamentos das coisas, servindo como bússola lúcida em tempos de ruído e confusão.',
      coreDrive: 'Buscar a verdade objetiva, alcançar o discernimento filosófico e guiar outros através do conhecimento sólido.',
      shadowAspect: 'Isolamento em torres de marfim, frieza acadêmica e paralisia por excesso de análise que impede o envolvimento vital com a vida.',
      semanticAnchors: ['lucidez', 'sabedoria', 'discernimento', 'verdade', 'transmissão', 'compreensão']
    }
  }
};

export const SUB_ARCHETYPE_NAMES = {
  en: {
    scientist: 'Scientist', futurist: 'Futurist', illusionist: 'Illusionist', shaman: 'Shaman',
    athlete: 'Athlete', combatant: 'Combatant', martyr: 'Martyr', protagonist: 'Protagonist',
    designer: 'Designer', specialist: 'Specialist', spokesperson: 'Spokesperson', 'avant-garde': 'Avant-Garde',
    cosmopolitan: 'Cosmopolitan', challenger: 'Challenger', nomad: 'Nomad', traveler: 'Traveler',
    anarchist: 'Anarchist', activist: 'Activist', iconoclast: 'Iconoclast', pirate: 'Pirate',
    child: 'Child', reveler: 'Reveler', multiform: 'Multiform', joker: 'Joker',
    hedonist: 'Hedonist', naturist: 'Naturist', patriot: 'Patriot', sensualist: 'Sensualist',
    empath: 'Empath', interpreter: 'Interpreter', therapist: 'Therapist', vigilant: 'Vigilant',
    democrat: 'Democrat', realist: 'Realist', servant: 'Servant', sociable: 'Sociable',
    believer: 'Believer', novice: 'Novice', optimist: 'Optimist', perfectionist: 'Perfectionist',
    aristocrat: 'Aristocrat', diplomat: 'Diplomat', strategist: 'Strategist', leader: 'Leader',
    detective: 'Detective', hermit: 'Hermit', guru: 'Guru', intellectual: 'Intellectual'
  },
  pt: {
    scientist: 'Cientista', futurist: 'Futurista', illusionist: 'Ilusionista', shaman: 'Xamã',
    athlete: 'Atleta', combatant: 'Combatente', martyr: 'Mártir', protagonist: 'Protagonista',
    designer: 'Designer', specialist: 'Especialista', spokesperson: 'Porta-Voz', 'avant-garde': 'Vanguardista',
    cosmopolitan: 'Cosmopolita', challenger: 'Desafiador', nomad: 'Nômade', traveler: 'Viajante',
    anarchist: 'Anarquista', activist: 'Ativista', iconoclast: 'Iconoclasta', pirate: 'Pirata',
    child: 'Criança', reveler: 'Folião', multiform: 'Multiforme', joker: 'Coringa',
    hedonist: 'Hedonista', naturist: 'Naturista', patriot: 'Patriota', sensualist: 'Sensualista',
    empath: 'Empata', interpreter: 'Intérprete', therapist: 'Terapeuta', vigilant: 'Vigilante',
    democrat: 'Democrata', realist: 'Realista', servant: 'Servidor', sociable: 'Sociável',
    believer: 'Crente', novice: 'Novato', optimist: 'Otimista', perfectionist: 'Perfeccionista',
    aristocrat: 'Aristocrata', diplomat: 'Diplomata', strategist: 'Estrategista', leader: 'Líder',
    detective: 'Detetive', hermit: 'Eremita', guru: 'Guru', intellectual: 'Intelectual'
  }
};

export const STATEMENTS = {
  en: {},
  pt: {
    identity_01: 'Sinto-me mais realizado quando crio algo que carrega minha assinatura pessoal e distinta.',
    identity_02: 'Prefiro trilhar um caminho inexplorado sozinho do que me misturar confortavelmente ao consenso de um grupo.',
    identity_03: 'Meu crescimento pessoal e autodeterminação devem ter prioridade sobre atender às expectativas dos outros.',
    identity_04: 'Defino meu valor por minhas habilidades e conquistas singulares, e não pelos grupos aos quais pertenço.',
    identity_05: 'Meu propósito mais profundo vem de servir a uma comunidade ou causa maior do que eu mesmo.',
    identity_06: 'A verdadeira força é encontrada na solidariedade, na identidade compartilhada e na união mútua.',
    identity_07: 'A harmonia e a coesão social são mais importantes do que a autopromoção de indivíduos isolados.',
    identity_08: 'Sinto-me mais pleno quando faço parte de um coletivo acolhedor onde todos cuidam uns dos outros.',
    order_01: 'A clareza, a disciplina e regras estruturadas são essenciais para evitar o caos e alcançar a excelência.',
    order_02: 'Encontro grande conforto e eficácia em manter rotinas previsíveis e padrões metodológicos bem definidos.',
    order_03: 'Antes de agir, organizo sistematicamente meu ambiente e planejo formas de mitigar possíveis riscos.',
    order_04: 'A maestria exige adesão disciplinada a princípios consolidados e prática persistente.',
    order_05: 'Regras rígidas e rotinas repetitivas sufocam minha criatividade e minha energia vital.',
    order_06: 'Prospero quando tenho total liberdade para improvisar, mudar de rumo e explorar caminhos à medida que avanço.',
    order_07: 'Regras são apenas sugestões históricas; quando impedem o progresso, devem ser quebradas.',
    order_08: 'Prefiro arriscar o caos e a incerteza a suportar o confinamento ou a estagnação.',
    action_01: 'Quando surge um obstáculo, meu instinto natural é enfrentá-lo de frente com coragem e firmeza.',
    action_02: 'Sinto-me à vontade para provocar confrontos necessários se essa for a única forma de alcançar o objetivo.',
    action_03: 'Respeito quem toma a iniciativa e assume o comando em situações caóticas em vez de esperar por consenso.',
    action_04: 'A vida é uma arena onde devemos lutar ativamente para afirmar nossa visão e proteger nossos valores.',
    action_05: 'Meu papel natural é oferecer um refúgio acolhedor, ouvindo com empatia e aliviando o fardo dos outros.',
    action_06: 'Desarmar tensões e restaurar a paz é muito mais valioso do que vencer uma discussão.',
    action_07: 'Prefiro liderar pelo incentivo gentil e apoio emocional do que pelo comando autoritário.',
    action_08: 'Sou profundamente sensível aos sentimentos não ditos e à atmosfera emocional das pessoas ao meu redor.',
    cognition_01: 'Só aceito uma afirmação como verdadeira quando ela pode ser demonstrada com evidências claras e lógica rigorosa.',
    cognition_02: 'Problemas complexos devem ser desmembrados sistematicamente em partes mensuráveis e verificáveis.',
    cognition_03: 'Desconfio de afirmações místicas ou sem fundamento empírico até que sejam confirmadas por observação sólida.',
    cognition_04: 'O conhecimento deve ser prático, testável e diretamente aplicável à realidade cotidiana.',
    cognition_05: 'Frequentemente percebo conexões sutis, padrões e sincronicidades que a lógica cartesiana não consegue explicar.',
    cognition_06: 'Confio em minha intuição e em pressentimentos tanto quanto — ou até mais que — em dados estatísticos formais.',
    cognition_07: 'O mundo é repleto de mistérios e simbolismos que não podem ser reduzidos a fórmulas mecânicas.',
    cognition_08: 'Para compreender verdadeiramente a realidade, é preciso alinhar o coração e o espírito, não apenas o intelecto analítico.',
    expression_01: 'Gosto de capturar a atenção de um ambiente e inspirar as pessoas com minha presença e entusiasmo.',
    expression_02: 'Uma boa ideia perde seu impacto a menos que seja comunicada com brilho, charme e impacto expressivo.',
    expression_03: 'Naturalmente uso humor, histórias ou recursos estéticos para criar impressões memoráveis e cativantes.',
    expression_04: 'Estar visível e despertar a imaginação e a empolgação dos outros me energiza profundamente.',
    expression_05: 'Prefiro atuar nos bastidores e deixar que meus resultados e consistência falem por si mesmos.',
    expression_06: 'Autopromoção exagerada e teatralidades superficiais me parecem desconfortáveis ou artificiais.',
    expression_07: 'Prefiro compartilhar reflexões profundas com poucos amigos confiáveis do que entreter uma multidão.',
    expression_08: 'A verdadeira autoridade é sóbria, serena e livre de ruídos desnecessários.',
    horizon_01: 'Sou fascinado pelo futuro e busco constantemente descobrir as ideias que estão emergindo na vanguarda.',
    horizon_02: 'A tradição muitas vezes é apenas pressão social de antepassados; devemos reinventar paradigmas e evoluir.',
    horizon_03: 'Sinto-me energizado ao explorar conceitos pioneiros que desafiam o pensamento convencional e quebram moldes.',
    horizon_04: 'O passado é apenas um degrau de aprendizado; o verdadeiro valor reside para onde a humanidade ruma amanhã.',
    horizon_05: 'A sabedoria ancestral e as tradições clássicas trazem respostas fundamentais que novidades passageiras não substituem.',
    horizon_06: 'Sinto o dever profundo de preservar nossas raízes culturais, nossa história e nossos pilares comprovados pelo tempo.',
    horizon_07: 'A novidade pela simples novidade é vazia; devemos reverenciar aquilo que resistiu ao teste do tempo.',
    horizon_08: 'O verdadeiro pertencimento nasce de sentir-se conectado a uma linhagem duradoura e a uma história viva.'
  }
};
