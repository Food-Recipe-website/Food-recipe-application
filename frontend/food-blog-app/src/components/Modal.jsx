import PropTypes from 'prop-types'
// Reusable modal component for displaying content in a popup dialog.
// Accepts child elements as content and an onClose function to close the modal.
export default function Modal({children, onClose}) {
  return (
    <>
        <div className='backdrop'onClick={onClose}></div>
            <dialog className='modal' open>
                {children}
            </dialog>
        
    </>
  )
}
// Validates the props passed to the Modal component.
// Ensures children contain valid React content and onClose is a function.
Modal.propTypes = {
  children: PropTypes.node,
  onClose: PropTypes.func.isRequired
}
