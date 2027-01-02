/* On an iPhone, every link to the Mac download goes to the App Store instead.
 * Other devices keep the links as written: iPads, Android phones and computers
 * go to download.html, which offers the Mac download or sends the link to a Mac.
 * download.html has its own iPhone view and does not load this file. */
(function () {
  var STORE = 'https://apps.apple.com/us/app/id6837880484'
  if (!/iPhone|iPod/.test(navigator.userAgent || '')) return

  function swap() {
    var links = document.querySelectorAll('a[href="download.html"]')
    for (var i = 0; i < links.length; i++) {
      var a = links[i]
      a.href = STORE
      if (!a.classList.contains('btn')) continue
      // Apple's own badge, unaltered, in place of the button.
      a.className = 'store-badge'
      a.innerHTML = '<img src="/assets/app-store-badge.svg" alt="Download on the App Store" width="120" height="40" />'
      // The small print beside a button names the Mac's requirements.
      var near = a.parentNode.classList.contains('cta-row') ? a.parentNode.parentNode : a.parentNode
      var notes = near.querySelectorAll('.fine, .micro')
      for (var j = 0; j < notes.length; j++) {
        notes[j].innerHTML = notes[j].innerHTML
          .replace(/(Clipboard history|Window Snap) is included in the Free plan\. Amlin /, '$1 is part of the Mac app. Amlin for iPhone ')
          .replace(/runs on Macs with Apple silicon and macOS 14 or later\.( There’s also an iPhone app[^.]*\.)?/,
            'needs iOS 17 or later. For now, it’s only on the US App Store. Use the Mac app to take notes on calls.')
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swap)
  else swap()

  // An App Store tap is this phone's download start.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://apps.apple.com/"]')
    if (a && window.amlinTrackOnce && window.amlinIsAutomated && !window.amlinIsAutomated()) {
      window.amlinTrackOnce('app_store_opened', {})
    }
  })
})()
