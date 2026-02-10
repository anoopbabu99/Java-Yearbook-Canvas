//this ts code is used to mimic multipage app (but actually its a singlepage app and we are hiding/showing html elements)
//it also alters url when we are on create or view accordingly!

window.addEventListener('DOMContentLoaded', () => {
    function handleRoute(): void {
        const path = window.location.pathname;
        if (path === "/" || path === "/index.html") {
            history.replaceState(null, "", "/create");
            handleRoute();
            return;
        }

        const createView = document.getElementById('createView')!;
        const viewView = document.getElementById('viewView')!;
        const btnCreate = document.getElementById('btnCreate')!;
        const btnView = document.getElementById('btnView')!;

        createView.style.display = 'none';
        viewView.style.display = 'none';
        btnCreate.classList.remove('active');
        btnView.classList.remove('active');

        if (path === "/view") {
            viewView.style.display = 'block';
            btnView.classList.add('active');
        } else {
            createView.style.display = 'block';
            btnCreate.classList.add('active');
        }
    }

    document.getElementById('btnCreate')!.addEventListener('click', () => {
        history.pushState(null, "", "/create");
        handleRoute();
    });

    document.getElementById('btnView')!.addEventListener('click', () => {
        history.pushState(null, "", "/view");
        handleRoute();
    });

    window.addEventListener('popstate', handleRoute);
    handleRoute();
});