#pragma once

#include <atomic>
#include <stdexcept>
#include <mutex>
#include <utility>

// ============================================================================
// ||                            Object Utilities                            ||
// ||                                                                        ||
// || Definition:                                                            ||
// ||   This file defines several object utilities. See the definitions or   ||
// ||   the demo link below.                                                 ||
// ||                                                                        ||
// || Demo @ compiler explorer:                                              ||
// ||   https://godbolt.org/z/194abnY6s                                      ||
// ============================================================================

namespace utils
{
    namespace obj
    {

        template <class T>
        struct WithObjId
        {
            [[nodiscard]] const std::uintptr_t get_obj_id() const noexcept
            {
                return reinterpret_cast<std::uintptr_t>(static_cast<const T *>(this));
            }
        };

    } // namespace obj

    namespace singleton
    {
        namespace leaky
        {
            // Prefer meyer if possible, but this is here to allow those few nasty cases
            // where a specific constructor call is required (e.g. binding of dependency
            // at the object construction)
            template <class T>
            class Singleton
            {
            public:
                template <typename... ARGS>
                static T &init(ARGS &&...args)
                {
                    bool call_once_was_invoked = false;

                    std::call_once(initialization_flag,
                                   [&]()
                                   {
                                       p.store(new T(std::forward<ARGS>(args)...), std::memory_order_release);
                                       call_once_was_invoked = true;
                                   });

                    if (!call_once_was_invoked)
                    {
                        throw std::runtime_error("Attempt to initialize singleton multiple times!");
                    }

                    return *p.load(std::memory_order_acquire);
                }

                [[nodiscard]] static T &get_instance()
                {
                    T *instance = p.load(std::memory_order_acquire);

                    if (instance == nullptr)
                    {
                        throw std::runtime_error("Attempt to get uninitialized singleton!");
                    }

                    return *instance;
                }

                static void release()
                {
                    T *instance = p.exchange(
                        nullptr,
                        std::memory_order_acq_rel);

                    delete instance;
                }

            protected:
                Singleton() = default;

                Singleton(Singleton const &) = delete;
                Singleton &operator=(Singleton const &) = delete;

            private:
                inline static std::once_flag initialization_flag;
                inline static std::atomic<T *> p{nullptr};
            };
        } // namespace leaky

        namespace meyer
        {
            template <class T>
            class Singleton
            {
            public:
                static T &get_instance()
                {
                    static_assert(std::is_default_constructible_v<T>);
                    static T instance;
                    return instance;
                }
            };
        } // namespace meyer
    } // namespace singleton
} // namespace utils