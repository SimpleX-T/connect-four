import { useState } from "react";
import PlayerBoard from "../player/PlayerBoard";
import StakingModal from "../components/StakingModal";

function PlayerPage() {
  const [gameStarted, setGameStarted] = useState(false);

  const handleStakeComplete = () => {
    setGameStarted(true);
  };

  const handleCancel = () => {
    setGameStarted(true);
  };

  return (
    <>
      {!gameStarted && (
        <StakingModal
          onStakeComplete={handleStakeComplete}
          onCancel={handleCancel}
        />
      )}
      <PlayerBoard />
    </>
  );
}

export default PlayerPage;
