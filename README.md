# Afnan Jhadwale · Embedded firmware

[View my résumé (PDF)](Afnan_Jhadwale_Embedded_Developer.pdf)

[![Portfolio and electronics lab](assets/preview.png)](https://afnanjhadwale.github.io/)

[Launch the lab](https://afnanjhadwale.github.io/#lab) · [Read the six engineering notes](https://afnanjhadwale.github.io/#notes) · [Experience and hackathons](https://afnanjhadwale.github.io/#experience) · [GitHub profile](https://github.com/afnanjhadwale)

Start with **Irrigation**. Advance three dry samples, change the rain input to 30% and step once more. Watch the relay and the rest timer. The browser uses a simplified soil score and tank cutoff so the decision rules are easy to inspect.

| Experiment | Try it |
| --- | --- |
| [Irrigation](https://afnanjhadwale.github.io/#lab-pump) | Compare model confirmation with a rain cutoff. |
| [Appliances](https://afnanjhadwale.github.io/#lab-voice) | Send a text command or select a channel using the direction buttons. |
| [GPIO](https://afnanjhadwale.github.io/#lab-gpio) | Map an eight-bit pattern to port 1 on the LPC1768. |
| [PWM](https://afnanjhadwale.github.io/#lab-pwm) | Change the duty cycle and inspect the match registers. |
| [MQTT](https://afnanjhadwale.github.io/#lab-mqtt) | Send a remote LED command, then publish another reading. |
| [Plant Health](https://afnanjhadwale.github.io/#lab-leaf) | Compare recorded results and the unsupported crop warning. |

The controls simulate selected behaviors. They never send commands to a device. Plant Health uses screenshots from the [team project](https://github.com/afnanjhadwale/Major_project). The prototype photo is AI-enhanced.

## Run locally

Open `index.html` directly or run `python -m http.server 8000 --bind 127.0.0.1` in this directory. No build step is required. The results link leads to the separate Smart Irrigation project.

## Browser tests

Install Node.js and run the commands in [the test workflow](.github/workflows/lab.yml). The suite exercises each module at three viewport widths, checks navigation and decodes the page images.
