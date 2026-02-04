
let day = 0;
let diff = 'EASY';

const pad = function (n) {
    return String(n).padStart(2, '0');
};

const now = new Date();
const utc_year = now.getUTCFullYear();
const utc_month_index = now.getUTCMonth();
const utc_day = now.getUTCDate();

const today_utc = new Date(Date.UTC(utc_year, utc_month_index, utc_day));
const month_ago_utc = new Date(Date.UTC(utc_year, utc_month_index, utc_day));
month_ago_utc.setUTCMonth(month_ago_utc.getUTCMonth() - 1);

const to_iso_date = function (dt) {
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
};

const input_el = document.getElementById('date');
input_el.max = to_iso_date(today_utc);
input_el.min = to_iso_date(month_ago_utc);
input_el.value = to_iso_date(today_utc);

const epoch_utc_ms = Date.UTC(2025, 8, 15);

const compute_day_number_from_iso = function (iso_string) {
    const parts = iso_string.split('-').map(Number);
    const year = parts[0];
    const month_index = parts[1] - 1;
    const day = parts[2];
    const selected_ms = Date.UTC(year, month_index, day);
    const diff_days = Math.floor((selected_ms - epoch_utc_ms) / (24 * 60 * 60 * 1000));
    return diff_days + 1;
};

const update_output_text = function (iso, n) {
    const output_el = document.getElementById('output');
    output_el.textContent = iso + ' → ' + n;
};

let correct = 0;
let hints = [];
let solution = "";
function display(inday, indiff) {
    day = inday;
    diff = indiff;
    const url = `https://btulehndzikuesmrzmhd.supabase.co/rest/v1/daily_integrals?select=day,difficulty,puzzle_data&difficulty=eq.${diff}&day=eq.${day}`;
    const headers = {
        "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0dWxlaG5kemlrdWVzbXJ6bWhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5OTEyNjcsImV4cCI6MjA3MzU2NzI2N30.jMxq5_046HHhE_p6BYCHeh_Oj0tUl5TSHQtI2tXGgBE",
        "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0dWxlaG5kemlrdWVzbXJ6bWhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc5OTEyNjcsImV4cCI6MjA3MzU2NzI2N30.jMxq5_046HHhE_p6BYCHeh_Oj0tUl5TSHQtI2tXGgBE",
        "Accept": "application/json"
    };

    fetch(url, { headers })
        .then(response => {
            if (!response.ok) throw new Error("Network response was not ok");
            return response.json();
        })
        .then(data => {
            console.log(data);
            if (data.length > 0) {
                render_latex_to_element(data[0].puzzle_data.latex.replaceAll("\n\n", "\\\\\n"), latex_output_el);
                correct = data[0].puzzle_data.answerPretty;
                hints = data[0].puzzle_data.hints;
                solution = data[0].puzzle_data.solutionMarkdown;
            }
        })
        .catch(error => console.error("Fetch error:", error));
}

if (typeof window.display !== 'function') {
    window.display = default_display;
}

function on_change() {
    const iso = input_el.value;
    const day_number = compute_day_number_from_iso(iso);
    display(day_number, diff);
};

input_el.addEventListener('change', on_change);
on_change();

const latex_input_el = document.getElementById('latex_input');
const latex_output_el = document.getElementById('latex_output');
const latex_render_btn = document.getElementById('latex_render_btn');
const latex_clear_btn = document.getElementById('latex_clear_btn');

function render_latex_to_element(latex_string, target_el) {
    if (typeof katex !== 'undefined' && typeof katex.render === 'function') {
        try {
            target_el.innerHTML = '';
            katex.render(latex_string, target_el, { throwOnError: false, displayMode: true });
        } catch (err) {
            target_el.textContent = 'KaTeX render error: ' + String(err);
        }
    } else {
        target_el.textContent = '$$' + latex_string + '$$';
    }
};

function on_render_click() {
    const latex_string = latex_input_el.value;
    render_latex_to_element(latex_string, latex_output_el);
};

function on_clear_click() {
    latex_input_el.value = '';
    latex_output_el.textContent = 'Rendered LaTeX will appear here.';
};

// latex_render_btn.addEventListener('click', on_render_click);
// latex_clear_btn.addEventListener('click', on_clear_click);

if (typeof window.display_latex !== 'function') {
    window.display_latex = function (latex_string) {
        latex_input_el.value = String(latex_string);
        render_latex_to_element(latex_string, latex_output_el);
    };
}


let result_el = document.getElementById("result");
document.getElementById("soln_input").onkeydown = (e) => {
    if (e.key === "Enter") {
        let answer = Number(e.target.value);
        if (answer == Number(correct)) result_el.innerText = "Correct!";
        else result_el.innerText = "Incorrect :(";
        console.log(answer, correct);
    }
}

document.getElementById("dropdown").onchange = (e) => {
    display(day, e.target.value);
}

let tip = document.getElementById("tip");

document.getElementById("hint1").onclick = (e) => {
    tip.innerText = hints[0];
}

document.getElementById("hint2").onclick = (e) => {
    tip.innerText = hints.join("\n\n");
}

document.getElementById("soln").onclick = (e) => {
    window.open(`render.html?diff=${diff}&day=${day}`, "_blank");
}