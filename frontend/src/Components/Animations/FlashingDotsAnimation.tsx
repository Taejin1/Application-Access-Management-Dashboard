import { keyframes, styled } from '@mui/material/styles';

interface IProps {
  colour?: string;
}

const dotFlashing = keyframes({
  '0%': {
    opacity: 1,
  },
  '50%, 100%': {
    opacity: 0.2,
  },
});

const Dot = styled('div')<IProps>(({ theme, colour }) => ({
  position: 'relative',
  width: '4px',
  height: '4px',
  borderRadius: '2px',
  backgroundColor: colour || theme.colours.core.white,
  color: colour || theme.colours.core.white,
}));

const DotLeft = styled(Dot)({
  animation: `${dotFlashing} 1s infinite alternate`,
  animationDelay: '0s',
});

const DotCenter = styled(Dot)({
  animation: `${dotFlashing} 1s infinite linear alternate`,
  animationDelay: '0.5s',
});

const DotRight = styled(Dot)({
  animation: `${dotFlashing} 1s infinite linear alternate`,
  animationDelay: '1s',
});

const Container = styled('div')({
  display: 'flex',
  gap: '3px',
});

export function FlashingDotsAnimation({ colour }: IProps): JSX.Element {
  return (
    <Container>
      <DotLeft colour={colour} />
      <DotCenter colour={colour} />
      <DotRight colour={colour} />
    </Container>
  );
}
