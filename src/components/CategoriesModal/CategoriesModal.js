import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import React, { Fragment, PureComponent } from 'react';
import { withTranslation } from 'react-i18next';
import Input from './Input';
import Modal from '../../components/Modal/Modal';
import {
  getAccountCflTransTypeApi,
  updateAccountCflTransTypeApi,
} from '../../api';
import { CategoryCard } from './CategoryCard';
import modalStyles from '../../components/Modal/ModalStyles';
import styles from './CategoriesStyles';
import Loader from '../../components/Loader/Loader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const ROW_SIZE = 3

class CategoriesModal extends PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      isReady: false,
      createInProgress: false,
      categories: [],
      newCategoryName: null,
      isEditMode: false,
      focusActive: false,
      keyboardHeight: 0,
    };
  }

  handleLongPress = () => this.setState({ isEditMode: true });

  handleEndEditModePress = () => this.setState({ isEditMode: false });

  removeCategory = transTypeId => {
    const { onRemoveCategory, onUpdateBankTrans, bankTrans } = this.props;
    const { categories } = this.state;

    this.setState({
      categories: this.state.categories.filter(
        c => c.transTypeId !== transTypeId,
      ),
    });

    if (transTypeId === bankTrans?.transTypeId) {
      const category = categories.find(c => c.createDefaultSupplier);
      onUpdateBankTrans({
        ...bankTrans,
        transTypeId: category.transTypeId,
        transTypeName: category.transTypeName,
      });
    }

    return onRemoveCategory(transTypeId);
  };

  handleCreateCategory = () => {
    const { onCreateCategory } = this.props;
    const { newCategoryName, createInProgress } = this.state;
    if (createInProgress || !newCategoryName) {
      return;
    }
    this.setState({
      isReady: false,
      createInProgress: true,
    });
    return onCreateCategory(newCategoryName).then(transTypeId => {
      if (this.props.companyId) {
        getAccountCflTransTypeApi
          .post({ body: { uuid: this.props.companyId } })
          .then(data => {
            this.setState({
              categories: data.filter(c => c.shonaScreen),
              isReady: true,
              newCategoryName: null,
              createInProgress: false,
            });
          });
      }
    });
  };

  handleUpdateNewCategoryName = newCategoryName =>
    this.setState({ newCategoryName });

  handleChangeCategory = newCategory => {
    this.setState({ isReady: false });

    return updateAccountCflTransTypeApi
      .post({
        body: newCategory,
      })
      .then(() => {
        if (this.props.companyId) {
          getAccountCflTransTypeApi
            .post({ body: { uuid: this.props.companyId } })
            .then(data => {
              this.setState({
                categories: data.filter(c => c.shonaScreen),
                isReady: true,
              });
            });
        }
      });
  };

  componentDidMount() {
    if (this.props.companyId) {
      getAccountCflTransTypeApi
        .post({ body: { uuid: this.props.companyId } })
        .then(data => {
          this.setState({
            categories: data.filter(c => c.shonaScreen),
            isReady: true,
          });
        });
    }
    this.keyboardShowSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      this.onKeyboardShow,
    );
    this.keyboardHideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      this.onKeyboardHide,
    );
  }
  componentWillUnmount() {
    this.keyboardShowSub && this.keyboardShowSub.remove();
    this.keyboardHideSub && this.keyboardHideSub.remove();
  }
  onKeyboardShow = e => {
    const height = e?.endCoordinates?.height || 0;
    this.setState({ keyboardHeight: height });
  };

  onKeyboardHide = () => {
    this.setState({ keyboardHeight: 0 });
  };
  focusInput = () => {
    this.setState({
      focusActive: true,
    });
  };
  blurInput = () => {
    this.setState({
      focusActive: false,
    });
  };

  render() {
    const { t, isRtl, isOpen, onClose, bankTrans, onSelectCategory } =
      this.props;
    const {
      categories,
      isEditMode,
      newCategoryName,
      createInProgress,
      isScrolling,
      isReady,
      keyboardHeight,
    } = this.state;

    return (
      <Modal
        isOpen={isOpen}
        onLeftPress={onClose}
        leftText={t('common:cancel')}
        title={t('bankAccount:selectCategory')}
      >
        <View style={{ flex: 1 }}>
          <KeyboardAwareScrollView
            enableOnAndroid={true}
            nestedScrollEnabled
            scrollEnabled
            extraScrollHeight={45}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={__inlineStyles.s1uuuq3a}
            contentContainerStyle={[
              styles.categoriesContainer,
              { overflow: 'hidden', paddingBottom: 45 },
            ]}
            scrollEventThrottle={16}
          >
            <TouchableOpacity
              onPress={this.handleEndEditModePress}
              activeOpacity={0}
              style={styles.bgBtn}
            />

            {!isReady && <Loader />}
            {isReady &&
              categories.map((c, i) => {
                const isSelected = bankTrans?.transTypeId === c?.transTypeId;

                return (
                  <Fragment key={c.transTypeId}>
                    <CategoryCard
                      isScrolling={isScrolling}
                      isEditMode={isEditMode}
                      isEditable={
                        !c.createDefaultSupplier &&
                        c.companyId !== '00000000-0000-0000-0000-000000000000'
                      }
                      isSelected={isSelected}
                      category={c}
                      onFocus={this.focusInput}
                      onBlur={this.blurInput}
                      onSelect={onSelectCategory}
                      onLongPress={this.handleLongPress}
                      onUpdateCategoryName={this.handleChangeCategory}
                      onRemove={this.removeCategory}
                    />
                    {i !== 0 && (i + 1) % ROW_SIZE === 0 && (
                      <View style={styles.categoriesDivider} />
                    )}
                  </Fragment>
                );
              })}
          </KeyboardAwareScrollView>

          <View
            style={[
              modalStyles.modalFooter,
              styles.modalFooter,
              Platform.OS === 'ios' ? { bottom: keyboardHeight } : null,
            ]}
          >
            <Text style={styles.submitBlockTitle}>
              {t('bankAccount:addNewCategory')}
            </Text>
            <Input
              isRtl={isRtl}
              inProgress={createInProgress}
              value={newCategoryName}
              onSubmit={this.handleCreateCategory}
              onChange={this.handleUpdateNewCategoryName}
            />
          </View>
        </View>
      </Modal>
    );
  }
}


const __inlineStyles = StyleSheet.create({
    s1uuuq3a: {
        backgroundColor: 'white',
        flex: 1,
        position: 'relative',
    }
});

export default withTranslation()(CategoriesModal);