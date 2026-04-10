import React, {PureComponent} from 'react'
import {withTranslation} from 'react-i18next'
import Modal from '../../../../../../components/Modal/Modal'
import AccountRemoveConfirm from './components/AccountRemoveConfirm'
import AccountDetails from './components/AccountDetails'

class AccountEditModal extends PureComponent {
    constructor(props) {
        super(props)
        this.state = ({
            confirmRemoveModalIsOpen: false,
            isPrimaryAccount: props.item.primaryAccount,
            accountNickname: props.item.accountNickname,
        })
    }

    handleToggleConfirmRemoveModal = () => {
        this.setState({ confirmRemoveModalIsOpen: !this.state.confirmRemoveModalIsOpen })
    }

    handleTogglePrimaryAccount = () => this.setState({ isPrimaryAccount: !this.state.isPrimaryAccount })

    handleChangeAccountName = (accountNickname) => {
        this.setState({accountNickname: accountNickname})
    }

    handleApplyChanges = () => {
        const {isPrimaryAccount, accountNickname} = this.state
        const {onUpdate} = this.props
        return accountNickname.length ? onUpdate({
            accountNickname,
            isPrimary: isPrimaryAccount,
        }) : null
    }

    onRemove = () => {
        this.setState({confirmRemoveModalIsOpen: false}, this.props.onRemove)
    }

    render() {
        const {confirmRemoveModalIsOpen, isPrimaryAccount, accountNickname} = this.state
        const {t, onClose, item} = this.props

        return (
            <Modal
                isOpen
                title={item.accountNickname}
                onLeftPress={onClose}
                activeOpacity={(!accountNickname.length) ? 0.8 : 0}
                onRightPress={this.handleApplyChanges}
                leftText={t('common:cancel')}
                rightText={t('common:apply')}
            >
                <AccountDetails
                    account={item}
                    isPrimaryAccount={isPrimaryAccount}
                    accountNickname={accountNickname}
                    onRemoveAccount={this.handleToggleConfirmRemoveModal}
                    onTogglePrimaryAccount={this.handleTogglePrimaryAccount}
                    onChangeAccountName={this.handleChangeAccountName}
                />

                {confirmRemoveModalIsOpen ? (
                    <AccountRemoveConfirm
                        account={item}
                        onSubmit={this.onRemove}
                        onClose={this.handleToggleConfirmRemoveModal}
                    />
                ) : null}
            </Modal>
        )
    }
}

export default withTranslation()(AccountEditModal);
