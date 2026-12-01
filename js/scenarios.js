
const scenarios = [
    {
        id: "DX-001",
        title: {
            ru: "Кража в жилом помещении",
            uz: "Turar joydagi o‘g‘irlik"
        },
        category: {
            ru: "Преступление против собственности",
            uz: "Mulkka qarshi jinoyat"
        },
        location: {
            ru: "Жилая квартира",
            uz: "Turar joy xonadoni"
        },
        difficulty: {
            ru: "Средний",
            uz: "O‘rta"
        },
        description: {
            ru: "Поступило сообщение о проникновении неизвестного лица в жилую квартиру и хищении имущества. Необходимо провести осмотр помещения, обнаружить и зафиксировать возможные следы.",
            uz: "Noma’lum shaxsning turar joyga kirib, mol-mulkni o‘g‘irlagani haqida xabar kelib tushdi. Xonani ko‘zdan kechirish, ehtimoliy izlarni aniqlash va qayd etish kerak."
        },
        evidence: [
            "fingerprint",
            "shoeprint",
            "blood_trace",
            "glove",
            "tool_marks",
            "mobile_phone"
        ]
    },

    {
        id: "DX-002",
        title: {
            ru: "Происшествие в служебном помещении",
            uz: "Xizmat xonasidagi hodisa"
        },
        category: {
            ru: "Осмотр служебного помещения",
            uz: "Xizmat xonasini ko‘zdan kechirish"
        },
        location: {
            ru: "Служебный кабинет",
            uz: "Xizmat kabineti"
        },
        difficulty: {
            ru: "Средний",
            uz: "O‘rta"
        },
        description: {
            ru: "В служебном кабинете обнаружены признаки возможного происшествия. Необходимо осмотреть рабочее место, мебель, документы и предметы, которые могут иметь значение для расследования.",
            uz: "Xizmat kabinetida ehtimoliy hodisa belgilariga duch kelindi. Ish joyi, mebel, hujjatlar va tergov uchun ahamiyatga ega bo‘lishi mumkin bo‘lgan buyumlarni ko‘zdan kechirish kerak."
        },
        evidence: [
            "fingerprint",
            "document_fragment",
            "metal_key",
            "mobile_phone",
            "glove",
            "tool_marks"
        ]
    },

    {
        id: "DX-003",
        title: {
            ru: "Дорожно-транспортное происшествие",
            uz: "Yo‘l-transport hodisasi"
        },
        category: {
            ru: "Транспортное происшествие",
            uz: "Transport hodisasi"
        },
        location: {
            ru: "Участок автомобильной дороги",
            uz: "Avtomobil yo‘li uchastkasi"
        },
        difficulty: {
            ru: "Высокий",
            uz: "Yuqori"
        },
        description: {
            ru: "На участке автомобильной дороги произошло столкновение транспортных средств. Необходимо осмотреть место происшествия, зафиксировать следы торможения, положение объектов и обнаруженные фрагменты.",
            uz: "Avtomobil yo‘lining ma’lum bir qismida transport vositalari to‘qnashuvi sodir bo‘lgan. Hodisa joyini ko‘zdan kechirish, tormoz izlarini, obyektlarning joylashuvini va aniqlangan qismlarni qayd etish kerak."
        },
        evidence: [
            "shoeprint",
            "blood_trace",
            "vehicle_fragments",
            "glass_fragments",
            "tire_marks",
            "metal_key"
        ]
    }
];


// Выбранное учебное дело
let activeScenario = null;


// Получение дела по его ID
function getScenarioById(id) {
    return scenarios.find(scenario => scenario.id === id) || null;
}


// Выбор учебного дела
function selectScenario(id) {
    const scenario = getScenarioById(id);

    if (!scenario) {
        console.error("Учебное дело не найдено:", id);
        return false;
    }

    activeScenario = scenario;

    localStorage.setItem("dalilx-active-scenario", id);

    return true;
}


// Восстановление последнего выбранного дела
function restoreActiveScenario() {
    const savedId = localStorage.getItem("dalilx-active-scenario");

    if (savedId && getScenarioById(savedId)) {
        activeScenario = getScenarioById(savedId);
    }

    return activeScenario;
}
