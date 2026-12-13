// =========================================================
// Алтай-Мед — Обработка форм и интерактивность (Лабораторная работа №5)
// =========================================================

document.addEventListener("DOMContentLoaded", function () {
    // Получаем все формы на странице через document.forms
    const forms = document.forms;

    for (let i = 0; i < forms.length; i++) {
        const form = forms[i];

        form.addEventListener("submit", function (event) {
            // Предотвращаем стандартную перезагрузку страницы
            event.preventDefault();

            // Считываем данные формы через FormData
            const formData = new FormData(form);
            const dataObject = {};
            formData.forEach(function (value, key) {
                dataObject[key] = typeof value === "string" ? value.trim() : value;
            });

            // Выводим данные формы в консоль разработчика
            console.log("Отправлена форма [" + (form.name || form.id || "без имени") + "]:", dataObject);

            // Валидация полей
            const validationError = validateFormData(form.name, dataObject);
            if (validationError) {
                Swal.fire({
                    icon: "error",
                    title: "Ошибка заполнения формы",
                    text: validationError,
                    confirmButtonText: "Исправить",
                    confirmButtonColor: "#0d529e"
                });
                return;
            }

            // Если отправлен отзыв на странице reviews.html — добавляем его на страницу
            if (form.name === "reviewForm") {
                appendReviewCard(dataObject);
                Swal.fire({
                    icon: "success",
                    title: "Спасибо за отзыв!",
                    text: "Ваш отзыв успешно опубликован на странице клиники «Алтай-Мед».",
                    confirmButtonText: "Отлично",
                    confirmButtonColor: "#10b981"
                });
                form.reset();
                return;
            }

            // Сообщение об успешной записи / отправке заявки через SweetAlert2
            let successTitle = "Заявка принята!";
            let successText = "Администратор клиники «Алтай-Мед» свяжется с вами в ближайшее время.";

            if (form.name === "homeDoctorForm") {
                successTitle = "Вызов врача оформлен";
                successText = "Дежурный врач свяжется с вами в течение 15 минут для уточнения времени визита.";
                // Закрываем модальное окно Bootstrap 4, если открыто
                if (window.jQuery && jQuery("#homeDoctorModal").length) {
                    jQuery("#homeDoctorModal").modal("hide");
                }
            } else if (form.name === "contactForm") {
                successTitle = "Сообщение отправлено";
                successText = "Мы получили ваше обращение и ответим на указанные контакты.";
            }

            Swal.fire({
                icon: "success",
                title: successTitle,
                text: successText,
                confirmButtonText: "Хорошо",
                confirmButtonColor: "#0d529e"
            });

            form.reset();
        });
    }

    // Предзаполнение направления при нажатии «Записаться к врачу» на doctors.html
    const doctorButtons = document.querySelectorAll(".js-book-doctor");
    doctorButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            const dept = btn.getAttribute("data-department");
            const doctorName = btn.getAttribute("data-doctor");
            const deptSelect = document.getElementById("modalDepartment");
            const commentInput = document.getElementById("modalSymptoms");
            if (deptSelect && dept) {
                deptSelect.value = dept;
            }
            if (commentInput && doctorName) {
                commentInput.value = "Запись на приём: " + doctorName;
            }
        });
    });
});

/**
 * Проверка корректности введённых данных в форме
 */
function validateFormData(formName, data) {
    // Проверка имени (присутствует во всех формах)
    const nameValue = data.patientName || data.authorName || data.contactName || "";
    if (nameValue.length < 2) {
        return "Пожалуйста, введите корректное имя (не менее 2 символов).";
    }

    // Проверка телефона (если поле присутствует в форме)
    if ("patientPhone" in data || "contactPhone" in data) {
        const phoneRaw = data.patientPhone || data.contactPhone || "";
        const digitsOnly = phoneRaw.replace(/\D/g, "");
        if (digitsOnly.length < 10 || digitsOnly.length > 11) {
            return "Введите корректный номер телефона (10–11 цифр, например +7 999 123-45-67).";
        }
    }

    // Проверка выбора направления
    if ("department" in data && (!data.department || data.department === "")) {
        return "Пожалуйста, выберите медицинское направление из списка.";
    }

    // Проверка адреса при вызове врача на дом
    if (formName === "homeDoctorForm" && (!data.patientAddress || data.patientAddress.length < 5)) {
        return "Укажите адрес в Барнауле для выезда врача (не менее 5 символов).";
    }

    // Проверка текста отзыва или сообщения
    if (formName === "reviewForm") {
        const rating = Number(data.reviewRating);
        if (isNaN(rating) || rating < 1 || rating > 5) {
            return "Выберите оценку от 1 до 5.";
        }
        if (!data.reviewText || data.reviewText.length < 10) {
            return "Текст отзыва слишком короткий (введите не менее 10 символов).";
        }
    }

    if (formName === "contactForm" && (!data.contactMessage || data.contactMessage.length < 10)) {
        return "Пожалуйста, опишите ваш вопрос подробнее (не менее 10 символов).";
    }

    return null;
}

/**
 * Добавляет новую карточку отзыва в DOM на странице reviews.html
 */
function appendReviewCard(data) {
    const list = document.getElementById("reviews-list");
    if (!list) return;

    const rating = Math.min(5, Math.max(1, Number(data.reviewRating) || 5));
    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
    const today = new Date().toLocaleDateString("ru-RU");

    const col = document.createElement("div");
    col.className = "col-md-6 mb-4";

    const card = document.createElement("div");
    card.className = "review-card";

    const starsEl = document.createElement("div");
    starsEl.className = "review-stars";
    starsEl.textContent = stars;

    const textEl = document.createElement("p");
    textEl.className = "mb-3";
    textEl.textContent = data.reviewText;

    const authorEl = document.createElement("div");
    authorEl.className = "font-weight-bold";
    authorEl.textContent = data.authorName;

    const metaEl = document.createElement("div");
    metaEl.className = "review-meta";
    metaEl.textContent = (data.reviewDepartment || "Общий приём") + " · " + today;

    card.appendChild(starsEl);
    card.appendChild(textEl);
    card.appendChild(authorEl);
    card.appendChild(metaEl);
    col.appendChild(card);

    list.insertBefore(col, list.firstChild);
}
