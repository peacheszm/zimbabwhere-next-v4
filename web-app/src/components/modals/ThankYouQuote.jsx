import Image from "next/image";
import Link from "next/link";
import Modal from "@/components/global/Modal";
import { useModal } from "@/contexts/ModalContext";

import {
  IconPlus,
  IconMapPin,
  IconChevronDown,
  IconClock,
} from "@tabler/icons-react";

export default function ThankYouQuoteModal({ clearForm }) {
  const { isModalOpen, getModalProps, closeModal } = useModal();
  const isThankYouQuoteModal = isModalOpen("ThankYouQuoteModal");

  return (
    <>
      {isThankYouQuoteModal && (
        <Modal
          title={
            "Your quote is being sent to our listed businesses and may take a moment to reflect on the Quote Request page."
          }
          onClose={() => closeModal("ThankYouQuoteModal")}
        >
          {/* The links close the modal too: its open state lives in the
              site-wide ModalContext, so leaving it open made it pop up again
              the next time someone opened Get a Quote */}
          <div className="btn_group">
            <button type="button" onClick={clearForm} className="btn btn-green">
              Request new quote
            </button>
            <Link
              href="/quotes"
              className="btn btn-green"
              onClick={() => closeModal("ThankYouQuoteModal")}
            >
              View all quotes
            </Link>
            <Link
              href="/"
              className="btn btn-green"
              onClick={() => closeModal("ThankYouQuoteModal")}
            >
              Back to home
            </Link>
          </div>
        </Modal>
      )}
    </>
  );
}
