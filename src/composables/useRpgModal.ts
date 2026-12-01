import { ref } from 'vue';
import { soundEngine } from '../game/engine/soundEngine';

const isRpgModalOpen = ref(false);

export function useRpgModal() {
  function openRpgModal() {
    isRpgModalOpen.value = true;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  function closeRpgModal() {
    soundEngine.pauseBgm();
    isRpgModalOpen.value = false;
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
      document.body.dataset.state = 'portfolio';
    }
  }

  return {
    isRpgModalOpen,
    openRpgModal,
    closeRpgModal,
  };
}
