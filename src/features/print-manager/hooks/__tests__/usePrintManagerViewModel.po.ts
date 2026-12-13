import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { RenderHookResult } from '@testing-library/react-native';
import type {
  PrintManagerBankId,
  PrintManagerPageNumber,
  UsePrintManagerViewModelOptions,
  UsePrintManagerViewModelResult,
} from '../../types';
import { usePrintManagerViewModel } from '../usePrintManagerViewModel';

export class PrintManagerViewModelPageObject {
  private readonly hookResult: RenderHookResult<
    UsePrintManagerViewModelResult,
    UsePrintManagerViewModelOptions
  >;

  public constructor(
    hookResult: RenderHookResult<
      UsePrintManagerViewModelResult,
      UsePrintManagerViewModelOptions
    >,
  ) {
    this.hookResult = hookResult;
  }

  public static render = (
    options: UsePrintManagerViewModelOptions,
  ): PrintManagerViewModelPageObject => {
    const rendered = renderHook(
      (currentOptions: UsePrintManagerViewModelOptions) =>
        usePrintManagerViewModel(currentOptions),
      { initialProps: options },
    );

    return new PrintManagerViewModelPageObject(rendered);
  };

  public get current(): UsePrintManagerViewModelResult {
    return this.hookResult.result.current;
  }

  public rerender = (options: UsePrintManagerViewModelOptions): void => {
    this.hookResult.rerender(options);
  };

  public waitForState = async (assertion: () => void): Promise<void> => {
    await waitFor(assertion);
  };

  public toggleBankSelection = (bankId: PrintManagerBankId): void => {
    act(() => {
      this.hookResult.result.current.toggleBankSelection(bankId);
    });
  };

  public togglePrintCurrentPageOnly = (): void => {
    act(() => {
      this.hookResult.result.current.togglePrintCurrentPageOnly();
    });
  };

  public goToNextPage = (): void => {
    act(() => {
      this.hookResult.result.current.goToNextPage();
    });
  };

  public goToPreviousPage = (): void => {
    act(() => {
      this.hookResult.result.current.goToPreviousPage();
    });
  };

  public goToPage = (page: PrintManagerPageNumber): void => {
    act(() => {
      this.hookResult.result.current.goToPage(page);
    });
  };

  public clearPrintError = (): void => {
    act(() => {
      this.hookResult.result.current.clearPrintError();
    });
  };

  public refresh = (): void => {
    act(() => {
      this.hookResult.result.current.refresh();
    });
  };

  public retry = (): void => {
    act(() => {
      this.hookResult.result.current.retry();
    });
  };

  public requestPrint = async (): Promise<boolean> => {
    let didSucceed = false;
    await act(async () => {
      didSucceed = await this.hookResult.result.current.requestPrint();
    });
    return didSucceed;
  };

  public startRequestPrint = (): Promise<boolean> => {
    let pendingRequest!: Promise<boolean>;
    act(() => {
      pendingRequest = this.hookResult.result.current.requestPrint();
    });
    return pendingRequest;
  };

  public settle = async (operation: () => Promise<void>): Promise<void> => {
    await act(async () => {
      await operation();
    });
  };

  public unmount = (): void => {
    this.hookResult.unmount();
  };
}
