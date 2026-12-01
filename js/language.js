
const translations = {
    ru: {
        workspace: "РАБОЧАЯ ОБЛАСТЬ",
        dashboard: "Главная",
        simulator: "Симулятор",
        evidence: "Доказательства",
        journal: "Журнал осмотра",
        teacher: "Преподаватель",
        systemReady: "Система готова",

        platform: "УЧЕБНАЯ ПЛАТФОРМА",
        welcome: "Добро пожаловать в DalilX",
        welcomeDescription:
            "Виртуальная среда для обучения криминалистическому осмотру.",

        modules: "Основные модули",

        simulatorDescription:
            "Осмотр виртуального места происшествия.",

        evidenceDescription:
            "Поиск и фиксация вещественных доказательств.",

        journalDescription:
            "Документирование результатов осмотра.",

        teacherDescription:
            "Контроль учебных результатов.",

        about: "О платформе",

        aboutDescription:
            "DalilX — интерактивная учебная платформа, предназначенная для практического освоения методов криминалистического осмотра.",

        moduleInDevelopment:
            "Модуль находится в разработке."
    },

    uz: {
        workspace: "ISH MAYDONI",
        dashboard: "Bosh sahifa",
        simulator: "Simulyator",
        evidence: "Dalillar",
        journal: "Ko‘zdan kechirish jurnali",
        teacher: "O‘qituvchi",
        systemReady: "Tizim tayyor",

        platform: "O‘QUV PLATFORMASI",
        welcome: "DalilX platformasiga xush kelibsiz",
        welcomeDescription:
            "Kriminalistik ko‘zdan kechirishni o‘rganish uchun virtual muhit.",

        modules: "Asosiy modullar",

        simulatorDescription:
            "Hodisa joyini virtual ko‘zdan kechirish.",

        evidenceDescription:
            "Ashyoviy dalillarni qidirish va qayd etish.",

        journalDescription:
            "Ko‘zdan kechirish natijalarini hujjatlashtirish.",

        teacherDescription:
            "O‘quv natijalarini nazorat qilish.",

        about: "Platforma haqida",

        aboutDescription:
            "DalilX — kriminalistik ko‘zdan kechirish usullarini amaliy o‘rganish uchun mo‘ljallangan interaktiv o‘quv platformasi.",

        moduleInDevelopment:
            "Modul ishlab chiqilmoqda."
    }
};


// Интерфейсный язык по умолчанию
function setLanguage(language) {
    if (!translations[language]) {
        language = "ru";
    }

    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;

        if (translations[language][key]) {
            element.textContent = translations[language][key];
        }
    });

    const languageSwitcher =
        document.getElementById("languageSwitcher");

    if (languageSwitcher) {
        languageSwitcher.value = language;
    }

    localStorage.setItem("dalilx-language", language);
}


// Запуск переключателя после загрузки страницы
document.addEventListener("DOMContentLoaded", () => {

    const savedLanguage =
        localStorage.getItem("dalilx-language") || "ru";

    setLanguage(savedLanguage);

    const languageSwitcher =
        document.getElementById("languageSwitcher");

    if (languageSwitcher) {
        languageSwitcher.addEventListener("change", event => {
            setLanguage(event.target.value);
        });
    }

});
