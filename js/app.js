(function () {
  "use strict";

  var STORAGE_KEY = "p6-interview-self-intro-draft";
  var BLANK = "______";
  var ready = false;
  var speakToken = 0;

  var ARTICLE_A_EXCEPTIONS = {
    useful: true,
    useless: true,
    unique: true,
    uniquely: true,
    university: true,
    unit: true,
    united: true,
    uniform: true,
    user: true,
    usual: true,
    usually: true,
    european: true,
    euro: true,
    one: true,
    once: true,
    unicorn: true
  };

  var ARTICLE_AN_SPECIAL = {
    active: true,
    honest: true,
    honestly: true,
    honour: true,
    honor: true,
    honourable: true,
    honorable: true,
    hour: true,
    hourly: true,
    heir: true,
    heiress: true
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function firstWord(phrase) {
    var match = String(phrase || "").trim().toLowerCase().match(/[a-z]+/);
    return match ? match[0] : "";
  }

  function articleFor(phrase) {
    var word = firstWord(phrase);
    if (!word) return "a";
    if (ARTICLE_AN_SPECIAL[word]) return "an";
    if (ARTICLE_A_EXCEPTIONS[word]) return "a";
    if ("aeiou".indexOf(word.charAt(0)) !== -1) return "an";
    return "a";
  }

  function normaliseInserted(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/(?:\s*[.。])+\s*$/g, "")
      .trim();
  }

  function cleanReason(value) {
    var text = normaliseInserted(value);
    text = text.replace(/^(?:because\b[\s,]*)+/i, "").trim();
    text = text.replace(/(?:\s*[.。])+\s*$/g, "").trim();
    return text;
  }

  function parseItems(text, mode) {
    var raw = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var parts = mode === "lines" ? raw.split(/\n+/) : raw.split(/[,、;；]+/);
    var items = [];
    var seen = {};
    for (var i = 0; i < parts.length; i += 1) {
      var item = parts[i].replace(/\s+/g, " ").trim();
      item = item.replace(/^(?:and)\b\s+/i, "").trim();
      item = item.replace(/(?:\s*[.。])+\s*$/g, "").trim();
      if (!item) continue;
      var key = item.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      items.push(item);
    }
    return items;
  }

  function joinList(items) {
    if (!items.length) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return items[0] + " and " + items[1];
    return items.slice(0, -1).join(", ") + ", and " + items[items.length - 1];
  }

  function toggleInText(current, phrase, mode) {
    var items = parseItems(current, mode);
    var key = phrase.toLowerCase();
    var index = -1;
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].toLowerCase() === key) {
        index = i;
        break;
      }
    }
    if (index >= 0) items.splice(index, 1);
    else items.push(phrase);
    return mode === "lines" ? items.join("\n") : items.join(", ");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      if (ch === "&") return "&amp;";
      if (ch === "<") return "&lt;";
      if (ch === ">") return "&gt;";
      if (ch === '"') return "&quot;";
      return "&#39;";
    });
  }

  function currentGreeting() {
    return normaliseInserted(byId("greeting-text").value) || "Good morning";
  }

  function setGreeting(value) {
    byId("greeting-text").value = value || "Good morning";
    syncGreetingChips();
  }

  function syncGreetingChips() {
    var current = currentGreeting().toLowerCase();
    var buttons = document.querySelectorAll('[data-group="greeting"]');
    for (var i = 0; i < buttons.length; i += 1) {
      var on = buttons[i].getAttribute("data-value").toLowerCase() === current;
      buttons[i].classList.toggle("is-selected", on);
      buttons[i].setAttribute("aria-checked", on ? "true" : "false");
    }
  }

  function setPressed(button, on) {
    button.classList.toggle("is-selected", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function syncChoiceChips(group, items) {
    var keys = {};
    for (var i = 0; i < items.length; i += 1) keys[items[i].toLowerCase()] = true;
    var buttons = document.querySelectorAll('[data-group="' + group + '"]');
    for (var j = 0; j < buttons.length; j += 1) {
      var value = normaliseInserted(buttons[j].getAttribute("data-value")).toLowerCase();
      setPressed(buttons[j], !!keys[value]);
    }
  }

  function buildModel() {
    var greeting = currentGreeting() || "Good morning";
    var englishName = normaliseInserted(byId("english-name").value);
    var age = normaliseInserted(byId("age").value);
    var school = normaliseInserted(byId("primary-school").value);
    var traitItems = parseItems(byId("traits-text").value, "commas");
    var subject = normaliseInserted(byId("favourite-subject").value);
    var reason = cleanReason(byId("subject-reason").value);
    var activityItems = parseItems(byId("extracurricular-text").value, "lines");
    var skillItems = parseItems(byId("skills-text").value, "commas");
    var targetRaw = normaliseInserted(byId("target-school").value);
    var target = targetRaw || "the school";
    var traits = joinList(traitItems);
    var activities = joinList(activityItems);
    var skills = joinList(skillItems);
    var article = traitItems.length ? articleFor(traitItems[0]) : "a";

    var missing = [];
    if (!englishName) missing.push("英文名字");
    if (!age) missing.push("年齡");
    if (!school) missing.push("小學英文名稱");
    if (!traitItems.length) missing.push("性格形容詞");
    if (!subject) missing.push("喜歡的科目");
    if (!reason) missing.push("喜歡科目的原因");
    if (!activityItems.length) missing.push("興趣或課外活動");
    if (!skillItems.length) missing.push("學到的品格或技能");

    function show(value) {
      return value || BLANK;
    }

    var paragraphs = [
      greeting + ", Principal and teachers.",
      "My name is " + show(englishName) + ", and I am " + show(age) + " years old. I am currently studying at " + show(school) + ".",
      "I would describe myself as " + article + " " + show(traits) + " learner. At school, my favourite subject is " + show(subject) + ". I like it because " + show(reason) + ". I believe learning is not just about memorising facts, but understanding how things work in real life. Outside the classroom, I enjoy " + show(activities) + ". These experiences have taught me the importance of " + show(skills) + " when facing challenges.",
      "It is a great honour to be interviewed by " + target + " today. To be honest, I understand that my current academic results may not be the very top or fully meet your school's high standards yet. However, I have a strong passion for learning and a lot of room to grow.",
      "I am deeply attracted to your school because of your activity-based learning approach, which helps students gain new knowledge through hands-on experiences and interaction. This dynamic style suits me best, as I learn much better by exploring and participating rather than just reading textbooks. I truly believe that in such a supportive and engaging environment, I can unlock my full potential and make continuous progress in both my studies and personal growth. If I am given the opportunity to study here, I will cherish every chance to learn and actively contribute to the school community.",
      "Thank you very much for your time."
    ];

    return {
      paragraphs: paragraphs,
      missing: missing,
      article: article,
      traits: traits,
      reason: reason,
      activities: activities,
      skills: skills,
      traitItems: traitItems,
      activityItems: activityItems,
      skillItems: skillItems,
      subject: subject
    };
  }

  function paint(model) {
    var essay = byId("essay");
    essay.replaceChildren();
    for (var i = 0; i < model.paragraphs.length; i += 1) {
      var p = document.createElement("p");
      p.textContent = model.paragraphs[i];
      essay.appendChild(p);
    }

    syncGreetingChips();
    syncChoiceChips("traits", model.traitItems);
    syncChoiceChips("activities", model.activityItems);
    syncChoiceChips("skills", model.skillItems);

    var subjectKey = model.subject.toLowerCase();
    var subjectButtons = document.querySelectorAll('[data-group="subject"]');
    for (var s = 0; s < subjectButtons.length; s += 1) {
      var subjectValue = normaliseInserted(subjectButtons[s].getAttribute("data-value")).toLowerCase();
      setPressed(subjectButtons[s], !!subjectKey && subjectKey === subjectValue);
    }

    var reasonKey = model.reason.toLowerCase();
    var reasonButtons = document.querySelectorAll('[data-group="reason"]');
    for (var r = 0; r < reasonButtons.length; r += 1) {
      setPressed(reasonButtons[r], !!reasonKey && reasonKey === reasonButtons[r].getAttribute("data-value").toLowerCase());
    }

    byId("traits-fragment").textContent = model.traitItems.length
      ? "I would describe myself as " + model.article + " " + model.traits + " learner."
      : "選擇或填寫後，這裡會顯示用 a 還是 an。";
    byId("reason-fragment").textContent = model.reason
      ? "I like it because " + model.reason + "."
      : "寫原因後，這裡會顯示 because 後面的英文。";

    var reminder = byId("reminder");
    reminder.replaceChildren();
    if (model.missing.length) {
      reminder.className = "reminder missing";
      var lead = document.createElement("p");
      lead.textContent = "還有這些欄未填。沒有分數，可以慢慢補，老師會看你的英文：";
      var list = document.createElement("ul");
      for (var m = 0; m < model.missing.length; m += 1) {
        var li = document.createElement("li");
        li.textContent = model.missing[m];
        list.appendChild(li);
      }
      reminder.appendChild(lead);
      reminder.appendChild(list);
    } else {
      reminder.className = "reminder ready";
      var done = document.createElement("p");
      done.textContent = "必填欄都填好了。可以請老師看看下面的英文是否通順、是否像你自己。沒有自動評分。";
      reminder.appendChild(done);
    }
  }

  function draftData() {
    return {
      v: 1,
      greeting: currentGreeting(),
      english_name: byId("english-name").value,
      age: byId("age").value,
      primary_school: byId("primary-school").value,
      traits: byId("traits-text").value,
      favourite_subject: byId("favourite-subject").value,
      subject_reason: byId("subject-reason").value,
      extracurricular: byId("extracurricular-text").value,
      skills_learned: byId("skills-text").value,
      target_school: byId("target-school").value
    };
  }

  function saveDraft() {
    var status = byId("save-status");
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draftData()));
      status.textContent = "已自動儲存在這部裝置。";
    } catch (err) {
      status.textContent = "這部瀏覽器未能在本機儲存草稿，這頁仍可繼續填寫。";
    }
  }

  function restoreDraft() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      return;
    }
    if (!raw) return;
    var data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return;
    }
    if (!data || typeof data !== "object") return;
    function pick(key) {
      return typeof data[key] === "string" ? data[key] : "";
    }
    var greeting = pick("greeting");
    setGreeting(greeting || "Good morning");
    byId("english-name").value = pick("english_name");
    byId("age").value = pick("age");
    byId("primary-school").value = pick("primary_school");
    byId("traits-text").value = pick("traits");
    byId("favourite-subject").value = pick("favourite_subject");
    byId("subject-reason").value = pick("subject_reason");
    byId("extracurricular-text").value = pick("extracurricular");
    byId("skills-text").value = pick("skills_learned");
    byId("target-school").value = pick("target_school");
  }

  function render() {
    paint(buildModel());
    if (ready) saveDraft();
  }

  function clearForm() {
    var fields = [
      "english-name",
      "age",
      "primary-school",
      "traits-text",
      "favourite-subject",
      "subject-reason",
      "extracurricular-text",
      "skills-text",
      "target-school"
    ];
    for (var i = 0; i < fields.length; i += 1) byId(fields[i]).value = "";
    setGreeting("Good morning");
  }

  function resetAll() {
    ready = false;
    clearForm();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* keep clearing the form even if storage is blocked */
    }
    stopSpeech();
    render();
    ready = true;
    byId("save-status").textContent = "草稿已從這部裝置清除。";
    setFeedback("已清除草稿。");
  }

  function setFeedback(message) {
    var box = byId("feedback");
    box.hidden = false;
    box.textContent = message;
  }

  function essayText() {
    return buildModel().paragraphs.join("\n\n");
  }

  function copyEssay() {
    var text = essayText();
    var helper = byId("copy-helper");
    function fallback() {
      helper.value = text;
      helper.removeAttribute("hidden");
      helper.focus();
      helper.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      helper.setAttribute("hidden", "");
      setFeedback(ok ? "已複製全文到剪貼簿。" : "未能自動複製，請長按預覽文字手動複製。");
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () {
        setFeedback("已複製全文到剪貼簿。");
      }).catch(fallback);
      return;
    }
    fallback();
  }

  function safeFileBase(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  }

  function buildDownloadHtml(paragraphs) {
    var body = paragraphs.map(function (paragraph) {
      return "<p>" + escapeHtml(paragraph) + "</p>";
    }).join("\n");
    return [
      "<!DOCTYPE html>",
      '<html lang="zh-Hant-HK">',
      "<head>",
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      "<title>Self-introduction</title>",
      "<style>",
      "*,*::before,*::after{box-sizing:border-box}",
      "html{font-size:100%}",
      "[hidden]{display:none !important}",
      'body{margin:0;background:#f7f4ee;color:#1c2b33;font-family:"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Noto Sans TC",sans-serif;line-height:1.55}',
      "main{width:100%;max-width:42rem;margin:0 auto;padding:16px}",
      "h1{margin:0 0 8px;font-size:1.6rem;line-height:1.3}",
      ".lead{margin:0 0 16px;color:#52636c}",
      "article{background:#fff;border:1px solid #e4d9c8;border-radius:16px;padding:16px}",
      'article p{margin:0 0 .95em;font-family:Georgia,"Palatino Linotype",Palatino,"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",serif;font-size:1.05rem;line-height:1.7;overflow-wrap:anywhere}',
      "article p:last-child{margin-bottom:0}",
      ".controls{display:flex;flex-direction:column;gap:8px;margin-top:12px}",
      'button{min-height:48px;padding:12px 14px;border-radius:12px;border:1.5px solid #9ec9c4;background:#fff;color:#0c4f4b;font:inherit;font-weight:700;touch-action:manipulation}',
      "#read-aloud{background:#0e6b64;color:#fff;border-color:#0e6b64}",
      "#speech-note{margin-top:10px;padding:8px 10px;border-radius:10px;background:#fff6e4;color:#6a4b12}",
      "@media(min-width:720px){.controls{flex-direction:row;flex-wrap:wrap}button{flex:1 1 9rem}}",
      "@media print{body{background:#fff}.lead,.controls,#speech-note{display:none !important}main{padding:0}article{border:none;padding:0}article p{font-size:12pt;color:#000}}",
      "@page{margin:16mm}",
      "</style>",
      "</head>",
      "<body>",
      "<main>",
      "<h1>Self-introduction</h1>",
      '<p class="lead">給老師查閱及列印。下面是學生合成的英文自我介紹。</p>',
      '<article id="essay" lang="en-GB">',
      body,
      "</article>",
      '<div class="controls">',
      '<button type="button" id="read-aloud">朗讀英文</button>',
      '<button type="button" id="stop-read">停止朗讀</button>',
      '<button type="button" id="print-page">列印</button>',
      "</div>",
      '<p id="speech-note" hidden>這部裝置未能朗讀英文。請改用列印，或請老師代讀。</p>',
      "</main>",
      "<script>",
      "(function(){",
      "var note=document.getElementById('speech-note');",
      "var readBtn=document.getElementById('read-aloud');",
      "var stopBtn=document.getElementById('stop-read');",
      "function showNote(){note.hidden=false;}",
      "if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance!=='function'){showNote();readBtn.disabled=true;stopBtn.disabled=true;return;}",
      "function norm(lang){return String(lang||'').replace('_','-').toLowerCase();}",
      "function pickVoice(voices){",
      "var i, lang, name;",
      "voices=voices||[];",
      "for(i=0;i<voices.length;i++){lang=norm(voices[i].lang);if(lang==='en-gb'||lang.indexOf('en-gb')===0)return voices[i];}",
      "for(i=0;i<voices.length;i++){name=voices[i].name||'';if(/british|united kingdom|\\buk\\b|en-gb/i.test(name))return voices[i];}",
      "for(i=0;i<voices.length;i++){lang=norm(voices[i].lang);if(lang==='en'||lang.indexOf('en-')===0)return voices[i];}",
      "return null;",
      "}",
      "var token=0;",
      "function voicesOf(){try{return window.speechSynthesis.getVoices()||[];}catch(e){return [];}}",
      "readBtn.addEventListener('click',function(){",
      "var synth=window.speechSynthesis;",
      "var my=++token;",
      "function start(voices){",
      "if(my!==token)return;",
      "var utter=new SpeechSynthesisUtterance(document.getElementById('essay').innerText);",
      "utter.lang='en-GB';",
      "var voice=pickVoice(voices);",
      "if(voice){try{utter.voice=voice;}catch(e){voice=null;}if(voice&&voice.lang)utter.lang=voice.lang;}",
      "utter.onerror=showNote;",
      "try{synth.cancel();synth.speak(utter);}catch(e){showNote();}",
      "}",
      "var voices=voicesOf();",
      "if(voices.length){start(voices);return;}",
      "var timer=setTimeout(function(){start(voicesOf());},350);",
      "synth.addEventListener('voiceschanged',function(){clearTimeout(timer);start(voicesOf());},{once:true});",
      "});",
      "stopBtn.addEventListener('click',function(){token++;try{window.speechSynthesis.cancel();}catch(e){showNote();}});",
      "document.getElementById('print-page').addEventListener('click',function(){window.print();});",
      "})();",
      "<\/script>",
      "</body>",
      "</html>"
    ].join("\n");
  }

  function downloadEssay() {
    var base = safeFileBase(byId("english-name").value);
    var filename = base ? "self-intro-" + base + ".html" : "self-intro.html";
    var html = buildDownloadHtml(buildModel().paragraphs);
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
    setFeedback("已下載 " + filename + "。這個檔可以離線打開。");
  }

  function speechSupported() {
    return "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  }

  function pickEnglishVoice(voices) {
    var list = [];
    try {
      list = Array.prototype.slice.call(voices || []);
    } catch (err) {
      list = [];
    }
    function norm(lang) {
      return String(lang || "").replace("_", "-").toLowerCase();
    }
    var i;
    for (i = 0; i < list.length; i += 1) {
      var lang = norm(list[i].lang);
      if (lang === "en-gb" || lang.indexOf("en-gb") === 0) return list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      if (/british|united kingdom|\buk\b|en-gb/i.test(list[i].name || "")) return list[i];
    }
    for (i = 0; i < list.length; i += 1) {
      var english = norm(list[i].lang);
      if (english === "en" || english.indexOf("en-") === 0) return list[i];
    }
    return null;
  }

  function showSpeechNote() {
    byId("speech-note").hidden = false;
  }

  function voicesReady(synth) {
    var existing = [];
    try {
      existing = synth.getVoices() || [];
    } catch (err) {
      existing = [];
    }
    if (existing.length) return Promise.resolve(existing);
    return new Promise(function (resolve) {
      var settled = false;
      function finish() {
        if (settled) return;
        settled = true;
        try {
          resolve(synth.getVoices() || []);
        } catch (err) {
          resolve([]);
        }
      }
      try {
        synth.addEventListener("voiceschanged", finish, { once: true });
      } catch (err) {
        finish();
        return;
      }
      setTimeout(finish, 350);
    });
  }

  function speakEssay() {
    if (!speechSupported()) {
      showSpeechNote();
      return;
    }
    var token = ++speakToken;
    var synth = window.speechSynthesis;
    var text = essayText();
    voicesReady(synth).then(function (voices) {
      if (token !== speakToken) return;
      var utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-GB";
      var voice = pickEnglishVoice(voices);
      if (voice) {
        try {
          utter.voice = voice;
        } catch (err) {
          voice = null;
        }
        if (voice && voice.lang) utter.lang = voice.lang;
      }
      utter.onerror = showSpeechNote;
      try {
        synth.cancel();
        synth.speak(utter);
      } catch (err) {
        showSpeechNote();
      }
    }).catch(showSpeechNote);
  }

  function stopSpeech() {
    speakToken += 1;
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch (err) {
      showSpeechNote();
    }
  }

  function onChipClick(event) {
    var button = event.target.closest("button[data-group]");
    if (!button || !button.closest("#worksheet")) return;
    var group = button.getAttribute("data-group");
    var value = button.getAttribute("data-value");
    if (group === "greeting") {
      setGreeting(value);
      render();
      return;
    }
    if (group === "traits") {
      byId("traits-text").value = toggleInText(byId("traits-text").value, value, "commas");
      render();
      return;
    }
    if (group === "skills") {
      byId("skills-text").value = toggleInText(byId("skills-text").value, value, "commas");
      render();
      return;
    }
    if (group === "activities") {
      byId("extracurricular-text").value = toggleInText(byId("extracurricular-text").value, value, "lines");
      render();
      return;
    }
    if (group === "subject") {
      var subject = byId("favourite-subject");
      var sameSubject = normaliseInserted(subject.value).toLowerCase() === normaliseInserted(value).toLowerCase();
      subject.value = sameSubject ? "" : value;
      render();
      return;
    }
    if (group === "reason") {
      var reason = byId("subject-reason");
      var sameReason = cleanReason(reason.value).toLowerCase() === value.toLowerCase();
      reason.value = sameReason ? "" : value;
      render();
    }
  }

  function bind() {
    byId("worksheet").addEventListener("click", onChipClick);
    byId("worksheet").addEventListener("submit", function (event) {
      event.preventDefault();
    });
    var watch = [
      "greeting-text",
      "english-name",
      "age",
      "primary-school",
      "traits-text",
      "favourite-subject",
      "subject-reason",
      "extracurricular-text",
      "skills-text",
      "target-school"
    ];
    for (var i = 0; i < watch.length; i += 1) {
      byId(watch[i]).addEventListener("input", render);
    }
    byId("fill-the-school").addEventListener("click", function () {
      byId("target-school").value = "the school";
      render();
    });
    byId("copy-btn").addEventListener("click", copyEssay);
    byId("download-btn").addEventListener("click", downloadEssay);
    byId("print-btn").addEventListener("click", function () {
      window.print();
    });
    byId("speak-btn").addEventListener("click", speakEssay);
    byId("stop-btn").addEventListener("click", stopSpeech);
    byId("reset-btn").addEventListener("click", function () {
      var dialog = byId("reset-dialog");
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
      else if (window.confirm("確定要清除所有已填內容，並刪除這部裝置上的草稿嗎？清除後不能還原。")) resetAll();
    });
    byId("confirm-reset").addEventListener("click", function () {
      var dialog = byId("reset-dialog");
      if (dialog.open && typeof dialog.close === "function") dialog.close();
      resetAll();
    });
    byId("cancel-reset").addEventListener("click", function () {
      byId("reset-dialog").close();
    });
    var greetingGroup = byId("greeting-group");
    greetingGroup.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      var buttons = Array.prototype.slice.call(greetingGroup.querySelectorAll("[data-group='greeting']"));
      var index = 0;
      for (var i = 0; i < buttons.length; i += 1) {
        if (buttons[i].classList.contains("is-selected")) index = i;
      }
      var forward = event.key === "ArrowRight" || event.key === "ArrowDown";
      var next = forward ? (index + 1) % buttons.length : (index - 1 + buttons.length) % buttons.length;
      event.preventDefault();
      setGreeting(buttons[next].getAttribute("data-value"));
      buttons[next].focus();
      render();
    });
    if (!speechSupported()) showSpeechNote();
  }

  bind();
  restoreDraft();
  render();
  ready = true;
})();
