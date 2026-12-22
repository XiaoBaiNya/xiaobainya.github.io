(function () {
  var root = document.documentElement;
  var current = null;

  var THEME_COLORS = {
    day: { light: '#eef6ff', dark: '#0d1526' },
    sunset: { light: '#fff2e9', dark: '#1b1220' },
    night: { light: '#eaf0ff', dark: '#070c17' }
  };

  // 按本地时间切换：白天 06:00-16:59，黄昏 17:00-18:59，晚上 19:00-05:59
  function periodForHour(hour) {
    if (hour >= 6 && hour < 17) return 'day';
    if (hour >= 17 && hour < 19) return 'sunset';
    return 'night';
  }

  function effectiveTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateThemeColor() {
    var colors = THEME_COLORS[current] || THEME_COLORS.day;
    var color = effectiveTheme() === 'dark' ? colors.dark : colors.light;
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].setAttribute('content', color);
    }
  }

  function applyPeriod() {
    var next = periodForHour(new Date().getHours());
    if (next !== current) {
      current = next;
      root.setAttribute('data-bg-period', next);
    }
    updateThemeColor();
  }

  applyPeriod();
  window.setInterval(applyPeriod, 60 * 1000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) applyPeriod();
  });

  // 手动切换深浅色时同步地址栏颜色
  if (window.MutationObserver) {
    new MutationObserver(updateThemeColor).observe(root, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }
  if (window.matchMedia) {
    var media = window.matchMedia('(prefers-color-scheme: dark)');
    if (media.addEventListener) media.addEventListener('change', updateThemeColor);
    else if (media.addListener) media.addListener(updateThemeColor);
  }
})();
