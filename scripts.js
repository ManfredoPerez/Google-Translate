import { $ } from "./dom.js";

class GoogleTrnaslator {
    static SUPPORTED_LANGUAGES = [
        "es",
        "en",
        "fr",
        "de",
        "it",
        "pt",
        "ru",
        "ja",
        "zh",
    ];

    static FULL_LANGUAGES_CODES = {
        es: 'es-ES',
        en: 'en-US',
        fr: 'fr-FR',
        de: 'de-DE',
        it: 'it-IT',
        pt: 'pt-PT',
        ru: 'ru-RU',
        ja: 'ja-JP',
        zh: 'zh-CN',
    }

    static DEFAULT_SOURCE_LANGUAGE = 'es';
    static DEFAULT_TARGET_LANGUAGE = 'en';

    constructor() {
        this.init();
        this.setupEventListeners();

        this.translationTimeout = null;
        this.currentTranslator = null;
        this.currentTranslatorKey = null;
        this.currentDetector = null;
    }

    init() {
        //Recuperamos todos lo elementos del DOM que necesitamos 
        this.inputText = $("#inputText");
        this.outputText = $("#outputText");
        this.sourceLanguage = $("#sourceLanguage");
        this.targetLanguage = $("#targetLanguage");
        this.swapLanguages = $("#swapLanguages");
        this.micButton = $("#micButton");
        this.copyButton = $("#copyButton");
        this.speakerButton = $("#speakerButton");

        //Configuracion Inicial
        this.targetLanguage.value = GoogleTrnaslator.DEFAULT_TARGET_LANGUAGE;

        // Verificar que el usuario tiene soporte para la APO de la tradiccion
        this.checkAPISupport();
    }
    checkAPISupport () {
        this.hasNativeTranslator = "Translator" in window;
        this.hasNativeDetector = "LanguageDetector" in window;

        if (!this.hasNativeTranslator || !this.hasNativeDetector) {
            console.warn("API nativa de traduccion y deteccion de idiomas no soportada en tu navegador");   
        }else {
            console.log("API nativa de IA disponible");
        }
    }

    setupEventListeners() {
        this.inputText.addEventListener("input", () => {
            //actualizar el contador de letas 

            //traducio el texto con un debounce
            this.debounceTranslate();

        });   

        this.sourceLanguage.addEventListener("change", () => {
            this.translate();
        });

        this.targetLanguage.addEventListener("change", () => {
            this.translate();
        });

        this.swapLanguages.addEventListener("click", () => {
            this.swapLanguages();
        });
    }

    debounceTranslate() {
        clearTimeout(this.translationTimeout);
        this.translationTimeout = setTimeout(() => {
            this.translate();
        }, 500);
    }


    async getTranslation(text) {
        const sourceLanguage = this.sourceLanguage.value;
        const targetLanguage = this.targetLanguage.value;

        if (sourceLanguage === targetLanguage) return text;

        try {
            const status = await window.Translator.availability({
                sourceLanguage,
                targetLanguage
            })

            if (status === "unavailable") {
                throw new Error(`Traduccion de ${sourceLanguage} a ${targetLanguage} no disponible`);
            }
        } catch (error) {
            console.error(error);
            throw new Error(`Traduccion de ${sourceLanguage} a ${targetLanguage} no disponible`);
        }

        //2. Realizar la traduccion
        const translatorKey = `${sourceLanguage}-${targetLanguage}`;
        
        try {
            if (
                !this.currentTranslator && this.currentTranslatorKey === translatorKey
            ) {
                this.currentTranslator = await window.Translater.create({
                    sourceLanguage,
                    targetLanguage,
                    monitor: (monitor) => {
                        monitor.addEventListener("downloadprogress", (e) => {
                            this.outputText.innerHTML = `<span class="loading">Descargando modelo: ${Math.floor(e.loaded * 100)}%</span>`;
                        })
                    }
                });
            }

            this.currentTranslatorKey = translatorKey;

            const translation = await this.currentTranslator.translate(text);
            return translation;   
        } catch (error) {
            console.error(error);
            return "Error al traducir";
        }
    }


    async translate() {
        //por hacer 
        const text = this.inputText.value.trim();
        if (!text) {
            this.outputText.textContent = "";
            return;
        }

        this.outputText.textContent = 'Traduciendo...';

        try {
            const translation = await this.getTranslation(text);
            this.outputText.textContent = translation;
            //vamos a llamar a la API de IA de Traduccion
        } catch (error) {
            console.error(error);
            const hasSupport = this.checkAPISupport();
            if (!hasSupport) {
                this.outputText.textContent = "!Error! No tienes soporte natico a la API de tradiccion con IA";
            }
        }
    }

    swapLanguages() {
        //intercambiar los idiomas del sourceLanguage y targetLanguage
    }
}


const googleTranslator = new GoogleTrnaslator();
