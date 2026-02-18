const hostname = window.location.hostname;

function blueskyHandler() {
    function waitForFeed(selector) {
        return new Promise(resolve => {
            const interval = setInterval(() => {
                const feed = document.querySelector(selector);
                if (feed) {
                    clearInterval(interval);
                    resolve(feed);
                }
            }, 200);
        });
    }

    function containsMedia(post) {
        const mediaContainer = post.querySelector(
            '[data-testid="contentHider-post"]'
        );
        if (!mediaContainer) return false;
        return !!mediaContainer.querySelector("img, video");
    }

    function processPost(post) {
        if (!(post instanceof HTMLElement)) return;
        if (post.dataset.mediaChecked) return;
        post.dataset.mediaChecked = "true";
        if (!containsMedia(post)) {
            post.style.display = "none";
        }
    }

    function init(feed) {
        // Initial pass
        feed.querySelectorAll('div[data-testid^="feedItem-"]').forEach(processPost);

        // Observe for new posts
        const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
                for (const node of mutation.addedNodes) {
                    if (!(node instanceof HTMLElement)) continue;
                    if (node.matches?.('div[data-testid^="feedItem-"]')) processPost(node);
                    node.querySelectorAll?.('div[data-testid^="feedItem-"]').forEach(processPost);
                }
            }
        });

        observer.observe(feed, { childList: true, subtree: true });
    }

    // Wait for all possible feeds
    const feeds = [
        '[data-testid="followingFeedPage-feed-flatlist"]',
        '[data-testid="customFeedPage-feed-flatlist"]',
        '[data-testid="discoverFeedPage-feed-flatlist"]'
    ];

    feeds.forEach(selector => {
        waitForFeed(selector).then(init);
    });
}

if (hostname.includes("bsky.app")) {
    blueskyHandler();
} 
// else if (hostname.includes("twitter.com")) {
//     twitterHandler();
// } 
// else if (hostname.includes("tumblr.com")) {
//     tumblrHandler();
// } 
else {
    console.log("No handler for this site");
}
