#pragma once

#include <memory>
#include <type_traits>

// ============================================================================
// ||                            Object Utilities                            ||
// ||                                                                        ||
// || Definition:                                                            ||
// ||   This file defines pointer utilities. See the definitions or the demo ||
// ||   link below.                                                          ||
// ||                                                                        ||
// || Demo @ compiler explorer:                                              ||
// ||   https://godbolt.org/z/hdbvv49PT                                      ||
// ============================================================================

namespace utils
{
    namespace ptr
    {
        template <typename T>
        struct is_shared_ptr : std::false_type
        {
        };

        template <typename T>
        struct is_shared_ptr<std::shared_ptr<T>> : std::true_type
        {
        };

        template <typename PTR, typename T>
            requires(
                !is_shared_ptr<std::remove_cv_t<PTR>>::value &&
                std::same_as<std::remove_cv_t<PTR>, std::remove_cv_t<T>>)
        [[nodiscard]] constexpr auto &deref_or(
            PTR *ptr,
            T &fallback) noexcept
        {
            return static_cast<
                std::conditional_t<
                    std::is_const_v<std::remove_reference_t<PTR>> || std::is_const_v<T>,
                    const PTR,
                    PTR> &>(ptr != nullptr ? *ptr : fallback);
        }

        template <typename T, typename U>
            requires(
                is_shared_ptr<std::remove_cv_t<T>>::value &&
                std::same_as<std::remove_cv_t<typename T::element_type>, std::remove_cv_t<U>>)
        [[nodiscard]] constexpr auto &deref_or(
            T &ptr,
            U &fallback) noexcept
        {
            return static_cast<
                std::conditional_t<
                    std::is_const_v<typename T::element_type> || std::is_const_v<U>,
                    const typename T::element_type,
                    typename T::element_type> &>(ptr != nullptr ? *ptr : fallback);
        }
    }
}
