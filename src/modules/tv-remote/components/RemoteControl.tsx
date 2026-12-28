import {Box, Text, type DOMElement} from 'ink';
import type {RemoteButton} from '../domain/remoteButton.js';
import {styles, type ButtonLook} from './RemoteControl.styles.js';

type Props = {
  pressed: RemoteButton | null;
  /** Receives the element of each button, to find it when clicking. */
  register: (button: RemoteButton, element: DOMElement | null) => void;
};

type ButtonProps = Props & {
  button: RemoteButton;
  icon: string;
  width: number;
  height?: number;
  look?: ButtonLook;
};

function Button(props: ButtonProps) {
  const {button, icon, width, height, look = 'key', register} = props;
  const pressed = props.pressed === button;
  return (
    <Box
      ref={element => register(button, element)}
      width={width}
      height={height}
      {...styles.button(look, pressed)}
    >
      <Text {...styles.icon(look, pressed)}>{icon}</Text>
    </Box>
  );
}

/** A television remote whose buttons light up when they are pressed. */
export function RemoteControl(props: Props) {
  return (
    <Box {...styles.body}>
      <Box {...styles.top}>
        <Text {...styles.brand}>emuctl</Text>
        <Button {...props} button="power" icon="●" look="power" width={5} />
      </Box>
      <Box {...styles.ring}>
        <Button {...props} button="up" icon="▲" look="direction" width={21} />
        <Box {...styles.middle}>
          <Button
            {...props}
            button="left"
            icon="◀"
            look="direction"
            width={6}
            height={3}
          />
          <Button {...props} button="ok" icon="OK" look="ok" width={9} />
          <Button
            {...props}
            button="right"
            icon="▶"
            look="direction"
            width={6}
            height={3}
          />
        </Box>
        <Button {...props} button="down" icon="▼" look="direction" width={21} />
      </Box>
      <Box {...styles.row}>
        <Button {...props} button="back" icon="◁" width={7} />
        <Button {...props} button="home" icon="⌂" width={7} />
        <Button {...props} button="playPause" icon="▶ ❚❚" width={7} />
      </Box>
      <Box {...styles.row}>
        <Button {...props} button="volumeDown" icon="−" width={7} />
        <Button {...props} button="mute" icon="MUTE" width={7} />
        <Button {...props} button="volumeUp" icon="+" width={7} />
      </Box>
    </Box>
  );
}
