import marimo

__generated_with = "0.23.14"
app = marimo.App(width="full")


@app.cell
def _():
    import marimo as mo
    from apiClient import APIClientWidget

    return APIClientWidget, mo


@app.cell(hide_code=True)
def _(APIClientWidget, mo):
    api_client = APIClientWidget()

    ui = mo.ui.anywidget(widget=api_client)
    ui
    return (ui,)


@app.cell
def _(ui):
    ui.value["response"]["json"][106]["title"]

    return


if __name__ == "__main__":
    app.run()
