
document.addEventListener("DOMContentLoaded", () => {

    const navigationButtons = document.querySelectorAll(".nav-item");
    const pages = document.querySelectorAll(".page");

    // Переключение страниц
    function openPage(pageId) {
        pages.forEach(page => page.classList.remove("active"));
        navigationButtons.forEach(button => button.classList.remove("active"));

        const selectedPage = document.getElementById(pageId);

        if (!selectedPage) {
            console.warn("Страница не найдена:", pageId);
            return;
        }

        selectedPage.classList.add("active");

        const selectedButton = document.querySelector(
            `.nav-item[data-page="${pageId}"]`
        );

        if (selectedButton) {
            selectedButton.classList.add("active");
        }

        if (pageId === "simulator") {
            renderScenarios();
        }
    }

    navigationButtons.forEach(button => {
        button.addEventListener("click", () => {
            openPage(button.dataset.page);
        });
    });


    // Текущий язык
    function getCurrentLanguage() {
        return localStorage.getItem("dalilx-language") || "ru";
    }

    function getLocalizedText(value) {
        const language = getCurrentLanguage();

        if (value && typeof value === "object") {
            return value[language] || value.ru || "";
        }

        return value || "";
    }


    // Создание карточек учебных дел
    function renderScenarios() {
        const scenarioList = document.getElementById("scenarioList");
        const scenarioCount = document.getElementById("scenarioCount");

        if (!scenarioList || typeof scenarios === "undefined") return;

        scenarioList.innerHTML = "";

        if (scenarioCount) {
            scenarioCount.textContent = scenarios.length;
        }

        const language = getCurrentLanguage();

        scenarios.forEach((scenario, index) => {
            const card = document.createElement("article");
            card.className = "scenario-card";

            const number = String(index + 1).padStart(2, "0");

            const buttonText = language === "uz"
                ? "Ishni tanlash"
                : "Выбрать дело";

            const evidenceText = language === "uz"
                ? "Dalil turlari"
                : "Виды доказательств";

            card.innerHTML = `
                <div class="scenario-card-top">
                    <span class="scenario-number">${number}</span>
                    <span class="scenario-id">${scenario.id}</span>
                </div>

                <div class="scenario-category"></div>
                <h2 class="scenario-title"></h2>
                <p class="scenario-description"></p>

                <div class="scenario-details">
                    <div>
                        <span>${language === "uz" ? "Joy" : "Место"}</span>
                        <strong class="scenario-location"></strong>
                    </div>

                    <div>
                        <span>${language === "uz" ? "Murakkablik" : "Сложность"}</span>
                        <strong class="scenario-difficulty"></strong>
                    </div>

                    <div>
                        <span>${evidenceText}</span>
                        <strong>${scenario.evidence.length}</strong>
                    </div>
                </div>

                <button class="scenario-select-button" type="button">
                    ${buttonText} →
                </button>
            `;

            card.querySelector(".scenario-category").textContent =
                getLocalizedText(scenario.category);

            card.querySelector(".scenario-title").textContent =
                getLocalizedText(scenario.title);

            card.querySelector(".scenario-description").textContent =
                getLocalizedText(scenario.description);

            card.querySelector(".scenario-location").textContent =
                getLocalizedText(scenario.location);

            card.querySelector(".scenario-difficulty").textContent =
                getLocalizedText(scenario.difficulty);

            card.querySelector(".scenario-select-button").addEventListener("click", () => {
                if (selectScenario(scenario.id)) {
                    renderCaseDetails();
                    openPage("case-details");
                }
            });

            scenarioList.appendChild(card);
        });
    }


    // Заполнение подробной карточки дела
    function renderCaseDetails() {
        if (!activeScenario) {
            restoreActiveScenario();
        }

        if (!activeScenario) {
            openPage("simulator");
            return;
        }

        const scenario = activeScenario;

        document.getElementById("detailCaseId").textContent = scenario.id;
        document.getElementById("detailCaseTitle").textContent =
            getLocalizedText(scenario.title);

        document.getElementById("detailCaseCategory").textContent =
            getLocalizedText(scenario.category);

        document.getElementById("detailCaseLocation").textContent =
            getLocalizedText(scenario.location);

        document.getElementById("detailCaseDifficulty").textContent =
            getLocalizedText(scenario.difficulty);

        document.getElementById("detailEvidenceCount").textContent =
            scenario.evidence.length;

        document.getElementById("detailCaseDescription").textContent =
            getLocalizedText(scenario.description);
    }


    // Возврат к списку дел
    const backButton = document.getElementById("backToCases");
    const cancelButton = document.getElementById("cancelCase");

    if (backButton) {
        backButton.addEventListener("click", () => {
            openPage("simulator");
        });
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", () => {
            openPage("simulator");
        });
    }


   
// Подготовка страницы осмотра
function renderInspection() {
    if (!activeScenario) {
        restoreActiveScenario();
    }

    if (!activeScenario) {
        alert(
            getCurrentLanguage() === "uz"
                ? "Avval o‘quv ishini tanlang."
                : "Сначала выберите учебное дело."
        );

        openPage("simulator");
        return false;
    }

    const caseName = document.getElementById("inspectionCaseName");

    if (caseName) {
        const language = getCurrentLanguage();

        const title = activeScenario.title[language]
            || activeScenario.title.ru;

        caseName.textContent =
            `${activeScenario.id} — ${title}`;
    }

    return true;
}


// Переход к осмотру
const startButton = document.getElementById("startInspection");


if (startButton) {
    startButton.addEventListener("click", () => {
        if (renderInspection()) {
            openPage("inspection");

            if (typeof window.initInspectionScene === "function") {
                window.initInspectionScene();
            } else {
                console.error("3D-движок не загружен!");
            }
        }
    });
}



    // Повторная отрисовка при переключении языка
    const languageSwitcher = document.getElementById("languageSwitcher");

    if (languageSwitcher) {
        languageSwitcher.addEventListener("change", () => {
            renderScenarios();

            if (document.getElementById("case-details").classList.contains("active")) {
                renderCaseDetails();
            }
        });
    }


    // Первоначальная загрузка
    restoreActiveScenario();
    renderScenarios();

});
