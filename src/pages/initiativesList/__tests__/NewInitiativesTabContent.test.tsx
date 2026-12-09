import { jest, describe, test, expect } from '@jest/globals';
import '@testing-library/jest-dom';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { renderWithContext } from '../../../utils/__tests__/test-utils';
import { InitiativeResponse } from '../../../api/generated/merchants/data-contracts';
import NewInitiativesTabContent from '../NewInitiativesTabContent';

const buildProps = (
  overrides?: Partial<React.ComponentProps<typeof NewInitiativesTabContent>>
) => ({
  isLoading: false,
  isError: false,
  initiatives: [] as Array<InitiativeResponse>,
  order: 'asc' as const,
  orderBy: 'initiativeName',
  onRequestSort: jest.fn(),
  onAdhere: jest.fn(),
  ...overrides,
});

describe('NewInitiativesTabContent', () => {
  test('shows loading state', () => {
    const props = buildProps({ isLoading: true });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(
      screen.getByText('pages.initiativesList.newInitiativesLoadingTitle')
    ).toBeInTheDocument();
    expect(
      screen.getByText('pages.initiativesList.newInitiativesLoadingSubtitle')
    ).toBeInTheDocument();
  });

  test('shows error state', () => {
    const props = buildProps({ isError: true });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('pages.initiativesList.newInitiativesErrorTitle')).toBeInTheDocument();
    expect(
      screen.getByText('pages.initiativesList.newInitiativesErrorSubtitle')
    ).toBeInTheDocument();
  });

  test('shows empty state', () => {
    const props = buildProps({ initiatives: [] });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('pages.initiativesList.emptyList')).toBeInTheDocument();
    expect(
      screen.getByText('pages.initiativesList.newInitiativesEmptySubtitle')
    ).toBeInTheDocument();
  });

  test('calls sort callback when user clicks sortable headers', () => {
    const onRequestSort = jest.fn();
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      onRequestSort,
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByText('pages.initiativesList.initiativeName'));
    fireEvent.click(screen.getByText('pages.initiativesList.organizationName'));

    expect(onRequestSort).toHaveBeenCalledTimes(2);
    expect(onRequestSort.mock.calls[0][1]).toBe('initiativeName');
    expect(onRequestSort.mock.calls[1][1]).toBe('organizationName');
  });

  test('shows active sort state for initiative name in ascending order', () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      order: 'asc',
      orderBy: 'initiativeName',
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('sorted ascending')).toBeInTheDocument();
    expect(screen.queryByText('sorted descending')).not.toBeInTheDocument();
  });

  test('shows active sort state for organization name in descending order', () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      order: 'desc',
      orderBy: 'organizationName',
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('sorted descending')).toBeInTheDocument();
    expect(screen.queryByText('sorted ascending')).not.toBeInTheDocument();
  });

  test('renders fallback dash when organizationName is empty or whitespace', () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: '   ',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('-')).toBeInTheDocument();
  });

  test('renders status chip for non-blacklisted and blacklisted initiatives', () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
          blacklisted: false,
        },
        {
          initiativeId: 'initiative-2',
          initiativeName: 'Bonus Blacklisted',
          organizationName: 'MIMIT',
          onboardStatus: 'NOT_ONBOARDABLE',
          blacklisted: true,
        },
      ],
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    expect(screen.getByText('enums.initiativeStatus.notOnboarded')).toBeInTheDocument();
    expect(screen.getByText('enums.initiativeStatus.blacklisted')).toBeInTheDocument();
  });

  test('handles ONBOARDABLE row actions', () => {
    const onAdhere = jest.fn();

    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      onAdhere,
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'pages.initiativesList.actions.adhere' }));
    expect(onAdhere).toHaveBeenCalledWith({
      initiativeId: 'initiative-1',
      initiativeName: 'Bonus Decoder',
    });
  });

  test('passes empty strings to onAdhere when initiativeId and initiativeName are missing', () => {
    const onAdhere = jest.fn();

    const props = buildProps({
      initiatives: [
        {
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      onAdhere,
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByRole('button', { name: 'pages.initiativesList.actions.adhere' }));
    expect(onAdhere).toHaveBeenCalledWith({
      initiativeId: '',
      initiativeName: '',
    });
  });

  test('renders disabled adhere action styles when adhere is disabled', () => {
    const onAdhere = jest.fn();

    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-1',
          initiativeName: 'Bonus Decoder',
          organizationName: 'MIMIT',
          onboardStatus: 'ONBOARDABLE',
        },
      ],
      onAdhere,
      isAdhereDisabled: true,
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    const adhereButton = screen.getByRole('button', {
      name: 'pages.initiativesList.actions.adhere',
    });

    expect(adhereButton).toBeDisabled();
    expect(adhereButton).toHaveStyle('cursor: not-allowed');
    expect(adhereButton).toHaveStyle('opacity: 0.5');
    fireEvent.click(adhereButton);
    expect(onAdhere).not.toHaveBeenCalled();
  });

  test('shows and closes not-onboardable modal for NOT_ONBOARDABLE row', async () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-2',
          initiativeName: 'Bonus Prova',
          organizationName: 'MIMIT',
          onboardStatus: 'NOT_ONBOARDABLE',
          blacklisted: false,
        },
      ],
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByTestId('not-onboardable-info-btn'));
    expect(screen.getByTestId('not-onboardable-modal')).toBeInTheDocument();
    expect(screen.getByText('pages.initiativesList.notOnboardableModal.title')).toBeInTheDocument();
    expect(
      screen.getByText('pages.initiativesList.notOnboardableModal.description')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('actions.okClose'));

    await waitFor(() => {
      expect(screen.queryByTestId('not-onboardable-modal')).not.toBeInTheDocument();
    });
  });

  test('shows blacklist description in modal for blacklisted NOT_ONBOARDABLE row', () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-3',
          initiativeName: 'Bonus Blacklisted',
          organizationName: 'MIMIT',
          onboardStatus: 'NOT_ONBOARDABLE',
          blacklisted: true,
        },
      ],
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByTestId('not-onboardable-info-btn'));
    expect(screen.getByTestId('not-onboardable-modal')).toBeInTheDocument();
    expect(screen.getByText('pages.initiativesList.notOnboardableModal.title')).toBeInTheDocument();
    expect(
      screen.getByText('pages.initiativesList.notOnboardableModal.blacklistDescription')
    ).toBeInTheDocument();
  });

  test('closes not-onboardable modal from footer action button', async () => {
    const props = buildProps({
      initiatives: [
        {
          initiativeId: 'initiative-2',
          initiativeName: 'Bonus Prova',
          organizationName: 'MIMIT',
          onboardStatus: 'NOT_ONBOARDABLE',
        },
      ],
    });

    renderWithContext(<NewInitiativesTabContent {...props} />);

    fireEvent.click(screen.getByTestId('not-onboardable-info-btn'));
    fireEvent.click(screen.getByTestId('not-onboardable-modal-close-btn'));

    await waitFor(() => {
      expect(screen.queryByTestId('not-onboardable-modal')).not.toBeInTheDocument();
    });
  });
});