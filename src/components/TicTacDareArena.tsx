import React from 'react';
import { Award, CheckCircle2, XCircle, RotateCcw, LogOut, Grid3X3 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { RoomCommsPanel } from './RoomCommsPanel';
import { sound } from '../services/soundEngine';

export const TicTacDareArena: React.FC = () => {
  const {
    user,
    activeRoom,
    selectTicTacDareCell,
    claimTicTacDareCell,
    resetTicTacDareBoard,
    advanceToNextLevel,
    leaveRoom
  } = useGame();

  const board = activeRoom?.ticTacDareState;
  if (!activeRoom || !board) return null;

  const isHost = activeRoom.hostId === user.id;
  const isTurnPlayer = user.id === board.currentTurnId;
  const currentTurnPlayer =
    board.currentTurnId === board.playerXId
      ? { id: board.playerXId, name: board.playerXName, symbol: 'X' }
      : { id: board.playerOId, name: board.playerOName, symbol: 'O' };

  const activeCell =
    board.activeCellIndex !== null ? board.cells[board.activeCellIndex] : null;
  const judgeId = board.currentTurnId === board.playerXId ? board.playerOId : board.playerXId;
  const isJudge = user.id === judgeId || (board.playerXId === board.playerOId && isHost);

  const maxLevel = activeRoom.maxLevel || 10;

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-2.5 sm:px-4 py-3 sm:py-4 space-y-4 font-pixel select-none">
      {/* Compact Header */}
      <div className="mc-panel p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Grid3X3 className="w-5 h-5 text-yellow-300" />
          <div>
            <span className="font-mc text-xs sm:text-sm text-yellow-300 block">TIC-TAC-DARE</span>
            <span className="text-[10px] text-emerald-400">
              LVL {activeRoom.selectedLevel}/{maxLevel} • #{activeRoom.code}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="mc-slot px-2.5 py-1 text-cyan-300">X: {board.playerXName}</span>
          <span className="mc-slot px-2.5 py-1 text-pink-300">O: {board.playerOName}</span>
          <button onClick={leaveRoom} className="mc-btn p-2 text-rose-400" title="Exit">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Winner Banner or Active Turn Callout */}
      {board.winnerId ? (
        <div className="mc-panel p-5 text-center space-y-3 border-2 border-yellow-400">
          <Award className="w-10 h-10 text-yellow-300 mx-auto" />
          <h2 className="font-mc text-base sm:text-lg text-yellow-300">
            {board.winnerId === 'draw'
              ? 'TIE GAME!'
              : `${board.winnerId === board.playerXId ? board.playerXName : board.playerOName} WINS (+100 PTS)!`}
          </h2>
          {isHost && (
            <div className="flex flex-wrap justify-center gap-2">
              {activeRoom.selectedLevel < maxLevel ? (
                <button
                  onClick={advanceToNextLevel}
                  className="mc-btn-emerald px-4 py-2.5 text-xs font-mc"
                >
                  LEVEL {activeRoom.selectedLevel + 1} →
                </button>
              ) : (
                <button onClick={resetTicTacDareBoard} className="mc-btn-gold px-4 py-2.5 text-xs font-mc flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>REMATCH</span>
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="mc-panel-dark p-3 text-center border border-[#444]">
          <span className="font-mc text-xs text-yellow-300">
            {activeCell
              ? `${currentTurnPlayer.name} (${currentTurnPlayer.symbol}) IS ON SQUARE #${activeCell.index + 1}`
              : `${currentTurnPlayer.name}'S TURN (${currentTurnPlayer.symbol}) — PICK A TILE`}
          </span>
        </div>
      )}

      {/* 3x3 Interactive Grid */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-md mx-auto">
        {board.cells.map((cell) => {
          const isOccupied = cell.symbol !== null;
          const isSelected = board.activeCellIndex === cell.index;
          return (
            <button
              key={cell.index}
              type="button"
              disabled={isOccupied || Boolean(board.winnerId) || board.activeCellIndex !== null || !isTurnPlayer}
              onClick={() => {
                sound.playClick();
                selectTicTacDareCell(cell.index);
              }}
              className={`aspect-square mc-panel-dark border-2 flex flex-col items-center justify-center p-2 transition-all ${
                isSelected
                  ? 'border-yellow-400 bg-[#2b2314] scale-[1.03]'
                  : isOccupied
                  ? cell.symbol === 'X'
                    ? 'border-cyan-400/70 bg-cyan-950/30'
                    : 'border-pink-400/70 bg-pink-950/30'
                  : isTurnPlayer && !board.winnerId && board.activeCellIndex === null
                  ? 'border-[#555] hover:border-yellow-300 cursor-pointer'
                  : 'border-[#333] opacity-85'
              }`}
            >
              {isOccupied ? (
                <span className={`font-mc text-3xl sm:text-4xl ${cell.symbol === 'X' ? 'text-cyan-300' : 'text-pink-400'}`}>
                  {cell.symbol}
                </span>
              ) : (
                <>
                  <span className="text-xl sm:text-2xl mb-1">
                    {cell.promptType === 'truth' ? '❓' : cell.promptType === 'dare' ? '🔥' : '⚡'}
                  </span>
                  <span className="font-mc text-[8px] sm:text-[9px] text-slate-300 uppercase">
                    {cell.promptType === 'tf' ? 'T/F' : cell.promptType}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Cell Challenge Modal / Box */}
      {activeCell && !board.winnerId && (
        <div className="mc-panel p-4 space-y-3 border-2 border-yellow-400 max-w-lg mx-auto text-center">
          <span className="inline-block px-2.5 py-0.5 bg-yellow-400 text-black font-mc text-[9px] uppercase">
            {activeCell.promptType === 'tf' ? 'TRUE OR FALSE' : activeCell.promptType.toUpperCase()}
          </span>
          <p className="text-xs sm:text-sm text-white font-bold">{activeCell.promptText}</p>

          {(isJudge || isTurnPlayer) ? (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => claimTicTacDareCell(activeCell.index, 'completed')}
                className="mc-btn-emerald py-2.5 text-[10px] font-mc flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>TRUE / CLAIM TILE</span>
              </button>
              <button
                onClick={() => claimTicTacDareCell(activeCell.index, 'failed')}
                className="mc-btn-redstone py-2.5 text-[10px] font-mc flex items-center justify-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>FALSE / PASS TURN</span>
              </button>
            </div>
          ) : (
            <p className="text-[10px] text-slate-400">
              {currentTurnPlayer.name} is completing this tile...
            </p>
          )}
        </div>
      )}

      {/* Emoji Reactions + Room Voice Messages */}
      <RoomCommsPanel showEmojiBar={true} compact={true} />
    </div>
  );
};
