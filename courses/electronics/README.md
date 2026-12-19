# Electronics course

[Course file](course.json) · [All 22 videos](../../examples/electronics/README.md) · [How the pipeline works](../../docs/pipeline/README.md)

This course takes a beginner from the first battery circuit to a microcontroller. It has 18 lessons and 20 topics. LAE makes one video of about 30 seconds for each topic.

Each topic states a rule and then works two cases that differ in one detail. For example, the pull-up lesson compares a button pin that has a pull-up resistor with the same pin after the resistor is removed.

## Lessons

### Unit 1 · Circuit basics

| Lesson | Topic | The learner can |
| --- | --- | --- |
| `ELEC-1` Will the LED light? | Closed circuit | Decide whether an LED in a drawn battery circuit lights by tracing whether the loop from one battery terminal back to the other is complete. |
| `ELEC-2` How much current flows? | Ohm's law | Calculate the current through a resistor from the voltage across it and its resistance. Predict how the current changes when only the resistance changes. |
| `ELEC-3` One path or two? | Series connection | Classify two components in a drawn circuit as in series by checking that the current has only one path through both. |
| `ELEC-3` One path or two? | Parallel connection | Classify two components in a drawn circuit as in parallel by checking that each one has its own path between the same two points. |
| `ELEC-4` Why the wire gets hot | Short circuit | Decide whether a drawn circuit is a short circuit by checking whether any path joins the two battery terminals without passing through a component that has resistance. |

### Unit 2 · Components

| Lesson | Topic | The learner can |
| --- | --- | --- |
| `ELEC-5` Which resistor does the LED need? | Current-limiting resistor | Calculate the series resistor for an LED from the supply voltage, the LED's forward voltage and the current you want. |
| `ELEC-6` Which way round does the LED go? | Diode | Decide whether an LED lights from the direction it faces in a drawn circuit. The anode must face the positive side of the supply. |
| `ELEC-7` Half the voltage from two resistors | Voltage divider | Calculate the output voltage of a two-resistor divider. Predict how the output changes when only the second resistor changes. |
| `ELEC-8` A component that stores charge | Capacitor | Decide whether current still flows into a capacitor from whether its voltage has reached the supply voltage. |
| `ELEC-9` A small current switches a large one | Transistor switch | Decide whether a load switched by an NPN transistor is on from whether current flows into the transistor's base. |

### Unit 3 · At the workbench

| Lesson | Topic | The learner can |
| --- | --- | --- |
| `ELEC-10` Which holes are connected? | Breadboard row | Decide whether two component leads on a breadboard are connected from the holes they sit in. |
| `ELEC-11` Across the part or in line with it? | Voltage measurement | Show where the probes go to measure the voltage of one component in a drawn circuit: one probe on each end of the component. |
| `ELEC-11` Across the part or in line with it? | Current measurement | Show where the meter goes to measure the current through one component in a drawn circuit: in a gap in the loop, in line with the component. |
| `ELEC-12` Heat the joint, not the solder | Soldering a through-hole joint | Order the steps of soldering a through-hole joint, and tell a good joint from a cold joint by its shape and surface. |

### Unit 4 · Microcontrollers

| Lesson | Topic | The learner can |
| --- | --- | --- |
| `ELEC-13` HIGH or LOW | Digital output pin | Predict whether an LED wired from an output pin to ground lights from the state the program sets on the pin. |
| `ELEC-14` Why the button reads nonsense | Pull-up resistor | Decide whether an input pin gives a reliable reading while its button is released from whether a pull-up resistor connects the pin to the supply. |
| `ELEC-15` Dimming with only on and off | Pulse-width modulation | Rank two pulse-width signals by LED brightness from their duty cycles. |
| `ELEC-16` Turning a voltage into a number | Analog-to-digital conversion | Estimate the reading of a 10-bit converter from the input voltage and the reference voltage. Predict the reading when only the input voltage changes. |
| `ELEC-17` Why a pin cannot run a motor | Pin current limit | Decide whether a load can connect straight to a microcontroller pin by comparing the current the load needs with the pin's limit. |
| `ELEC-18` Many devices on two wires | I2C bus | Decide whether a set of devices can share one I2C bus by checking that every device has a different address. |

## Make the videos

**Live runs use paid services.** The first command costs nothing. It prepares the script prompts and stops before the first request to an AI model.

```sh
pnpm run pipeline --produce --course courses/electronics/course.json --out .storage/electronics
pnpm run pipeline --inspect .storage/electronics --verify
```

To make the videos with your AI gateway key and the free [Kokoro voice](../../docs/pipeline/README.md#narrate-for-free-with-kokoro), add `--live`.

```sh
pnpm run pipeline --produce --course courses/electronics/course.json \
  --live --short-clips --voice kokoro --out .storage/electronics
```

To make only some lessons, copy the course file and delete the lessons that you do not want. The [example course file](../../examples/electronics/course.json) contains three lessons.

To make the videos without an AI gateway key, use [session mode](../../docs/pipeline/README.md#prepare-the-scripts). LAE then writes each request to a file and waits for the answer. We made the [example videos](../../examples/electronics/README.md) this way.

```sh
pnpm run pipeline --produce --course examples/electronics/course.json \
  --session --short-clips --stop-after scripts --out .storage/scripts
pnpm run pipeline --produce --session --from .storage/scripts \
  --voice kokoro --out .storage/videos
```

## Add your own topic

To let LAE research a new topic, start from a goal. LAE then finds sources and checks each quotation against the source page.

```sh
pnpm run pipeline --goal "Choose the base resistor for an NPN transistor that switches a 12 volt relay from a 3.3 volt pin" \
  --live --short-clips --questions --voice kokoro --out .storage/relay
```

Good goals name one decision and the detail that decides it. These goals extend the course.

- Read the value of a resistor from its four color bands.
- Tell whether a capacitor is polarized from the marks on its case, and connect it the right way round.
- Choose between a 5 volt and a 3.3 volt microcontroller pin for a sensor from the sensor's voltage limit.
- Decide whether a button needs debouncing from how the program counts its presses.
- Find the I2C address of a sensor with a bus scan.
- Calculate how long a battery lasts from its capacity in milliampere hours and the circuit's current.

## Circuit drawings

The diagram renderer draws electronic parts and three kinds of circuit. A storyboard selects a drawing with the `symbol` field of a panel.

![The parts, the battery loops, the input pins and the parallel branches that the renderer can draw.](../../docs/pipeline/circuit-symbols.png)

| Symbol | Drawing |
| --- | --- |
| `"battery"`, `"resistor"`, `"led"`, `"diode"`, `"capacitor"`, `"switch"`, `"button"`, `"transistor"`, `"ground"`, `"chip"`, `"multimeter"`, `"breadboard"`, `"solderingIron"` | One part |
| `{"loop": ["resistor", "led"], "state": "on"}` | A battery and one to three parts in a loop. The parts are `resistor`, `led`, `lamp` and `motor`. |
| `{"branches": ["lamp", "lamp"], "state": "on"}` | A battery and two parts in parallel. Each part has a branch of its own. |
| `{"pin": "pullUp", "button": "released"}` | A microcontroller input pin with a resistor and a button. |

| Field | Value | Effect |
| --- | --- | --- |
| `state` | `plain` | Shows the circuit without a result. |
| | `on` | Shows the current and lights the LED or lamp. |
| | `open` | Shows a break in the bottom wire of a loop. In parallel branches, removes the second part and keeps the first part lit. |
| | `overload` | Marks the first part of a loop as overloaded. Parallel branches do not have this state. |
| `pin` | `pullUp`, `pullDown` | Connects the resistor to the supply or to ground. The button connects to the other one. |
| | `floating` | Leaves out the resistor. A released button gives an unknown reading. |
| `button` | `released`, `pressed` | Sets the reading that the pin shows. |

The [symbol code](../../src/pipeline/video/motion/electronic-symbols.ts) contains the drawings.

## Parts for the lessons

You can follow every lesson with these parts.

- A solderless breadboard and jumper wires
- A battery holder with batteries, or a USB power supply for the breadboard
- Resistors: 150 ohms, 330 ohms, 1 kilohm and 10 kilohms
- Red LEDs, a push button, a 10 microfarad capacitor and an NPN transistor such as a 2N2222
- A digital multimeter
- A microcontroller board, such as an Arduino Uno or a Raspberry Pi Pico
- For lesson `ELEC-12`: a soldering iron, solder and a practice board

Disconnect the power before you change a circuit. Do not connect a battery's terminals to each other. Solder in a room with moving air and wear eye protection.

## Facts and sources

The `atoms` in the course file are short statements written for this course. Each topic lists pages for more reading in `sources`.

**We did not check the statements against those pages word by word.** A web search confirmed that each page exists and covers the topic, but we did not open the pages. A run that starts with `--goal` does check each quotation. Read the facts before you publish the videos.

The 5 volt, 2 volt and 20 milliampere values in the LED lesson are typical values. Use the values in the datasheet of your own parts.
