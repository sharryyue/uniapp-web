(function () {
  var doc = document,
    resizeEvt = 'orientationchange' in window ? 'orientationchange' : 'resize',
    reCalc = function () {
      var clientW = doc.documentElement.clientWidth;

      if (!clientW) {
        return;
      }

      clientW = clientW < 320 ? 320 : clientW;

      // if (clientW >= 750) {
      //     doc.getElementsByTagName('html')[0].style.fontSize = '100px';
      // } else {
      const fontSize = 100 * (clientW / 1920);
      doc.getElementsByTagName('html')[0].style.fontSize = (fontSize < 85 ? 85 : fontSize > 100 ? 100 : fontSize) + 'px';
      // }
    };

  if (!doc.addEventListener) {
    return;
  }

  window.addEventListener(resizeEvt, reCalc, false);
  doc.addEventListener('DOMContentLoaded', reCalc, false);
})();
