// デモ用の送信処理。実際にはどこにも送信しない（ポートフォリオ用）。
// 流れ：入力 → 「送信」ボタン → 入力内容の確認画面 → 「送信する」→ 完了画面
// 入力チェック（必須項目・メール形式）はブラウザ標準の機能（required / type="email"）を使う。
(function () {
  var forms = document.querySelectorAll('.order-form, .lesson-form');

  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function labelText(form, input) {
    var l = form.querySelector('label[for="' + input.id + '"]');
    return l ? l.textContent.trim() : '';
  }

  // フォームの入力内容を [見出し, 値] の一覧にする（画面の並び順どおり）
  function collectRows(form) {
    var rows = [];

    // 注文フォームの「商品名・金額」
    form.querySelectorAll('.order-product-summary p').forEach(function (p) {
      var m = p.textContent.replace(/\s+/g, '').split(/[:：]/);
      if (m.length >= 2) rows.push([m[0], m.slice(1).join(':')]);
    });

    var fields = form.querySelectorAll(
      'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, fieldset'
    );
    fields.forEach(function (f) {
      if (f.name === 'purpose-other') return; // 「その他」の内容は用途の行にまとめて表示する
      if (f.tagName === 'FIELDSET') {
        var legend = f.querySelector('legend');
        var chosen = [];
        f.querySelectorAll('input:checked').forEach(function (c) {
          var text = c.parentNode.textContent.replace(/\s+/g, ' ').trim();
          var detail = form.querySelector('input[name="purpose-other"]');
          if (c.value === 'other' && detail && detail.value.trim()) text += '（' + detail.value.trim() + '）';
          chosen.push(text);
        });
        rows.push([
          legend ? legend.textContent.trim() : '',
          chosen.length ? chosen.join('、') : '（未選択）'
        ]);
      } else {
        rows.push([labelText(form, f), f.value.trim() || '（未入力）']);
      }
    });
    return rows;
  }

  function scrollToForm(form) {
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showThanks(form, isLesson, name) {
    var box = el('div', 'form-thanks');
    box.setAttribute('role', 'status');
    box.appendChild(el('h2', '', isLesson ? 'お申込みありがとうございました' : 'ご注文ありがとうございました'));
    if (name) box.appendChild(el('p', '', name + ' 様'));
    box.appendChild(el('p', '', '内容を確認のうえ、担当よりご連絡いたします。'));
    box.appendChild(el('p', 'form-demo-note', '※ これはデモ用のサイトです。入力内容はどこにも送信・保存されていません。'));
    var a = el('a', 'btn-primary', 'トップページへ戻る');
    a.href = '../index.html';
    box.appendChild(a);

    form.textContent = '';
    form.classList.remove('is-confirming');
    form.classList.add('is-done');
    form.appendChild(box);
    scrollToForm(form);
  }

  function showConfirm(form, isLesson) {
    var nameInput = form.querySelector('input[name="name"]');
    var name = nameInput ? nameInput.value.trim() : '';

    var box = el('div', 'form-confirm');
    box.appendChild(el('h2', '', '入力内容の確認'));
    box.appendChild(el('p', 'form-confirm-lead', '以下の内容でよろしければ、「送信する」を押してください。'));

    var dl = el('dl', 'confirm-list');
    collectRows(form).forEach(function (r) {
      dl.appendChild(el('dt', '', r[0]));
      dl.appendChild(el('dd', '', r[1]));
    });
    box.appendChild(dl);

    box.appendChild(el('p', 'form-demo-note', '※ デモ用のフォームです。入力内容は送信されません。'));

    var actions = el('div', 'confirm-actions');
    var back = el('button', 'btn-secondary', '修正する');
    back.type = 'button';
    var send = el('button', 'btn-primary', '送信する');
    send.type = 'button';
    actions.appendChild(back);
    actions.appendChild(send);
    box.appendChild(actions);

    back.addEventListener('click', function () {
      box.remove();
      form.classList.remove('is-confirming'); // 入力内容を残したまま、入力画面に戻す
      scrollToForm(form);
    });
    send.addEventListener('click', function () {
      showThanks(form, isLesson, name);
    });

    form.classList.add('is-confirming');
    form.appendChild(box);
    scrollToForm(form);
  }

  // 用途で「その他」を選んだときだけ、内容の入力欄を表示して必須にする
  function setupOther(form) {
    var other = form.querySelector('input[name="purpose"][value="other"]');
    var box = form.querySelector('.other-detail');
    if (!other || !box) return;
    var input = box.querySelector('input');

    function sync() {
      box.hidden = !other.checked;
      input.required = other.checked;
    }
    other.addEventListener('change', sync);
    sync();
  }

  forms.forEach(function (form) {
    setupOther(form);
    form.addEventListener('submit', function (e) {
      e.preventDefault(); // 実際の送信（ページ移動）はしない
      showConfirm(form, form.classList.contains('lesson-form'));
    });
  });
})();
